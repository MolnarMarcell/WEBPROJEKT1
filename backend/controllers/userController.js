import userModel from '../models/userModel.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const UserController = {
    // Összes felhasználó lekérése
    async getAll(req, res) {
        try {
            const users = await userModel.getAll();
            res.json(users);
        } catch (error) {
            console.error('Error fetching users:', error);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    },

    // Felhasználó lekérése ID alapján
    async getById(req, res) {
        const { id } = req.params;
        try {
            const user = await userModel.getById(id);
            const { password, ...userWithoutPassword } = user; // Jelszó eltávolítása a válaszból
            if (userWithoutPassword) {
                res.json(userWithoutPassword);
            }
            if (user) {
                res.json(user);
            } else {
                res.status(404).json({ error: 'Nincs ilyen felhasználó' });
            }
        } catch (error) {
            console.error('Error fetching user:', error);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    },


    //profil lekérése
    async getProfile(req, res) {
        const userId = req.user.id; // A felhasználó ID-ja a tokenből
        try {
            const user = await userModel.getById(userId);
            if (user) {
                const { password, ...userWithoutPassword } = user;
                res.json(userWithoutPassword);
            } else {
                res.status(404).json({ error: 'Nincs ilyen felhasználó' });
            }
        } catch (error) {
            console.error('Error fetching user profile:', error);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    },

    // Új felhasználó hozzáadása
    async create(req, res) {
        //Multer middleware által feltöltött fájl elérési útja
        const { email, password, name, phone, profileimage } = req.body;
        const profileImagePath = req.file ? req.file.path : null; // Ellenőrizzük, hogy van-e feltöltött fájl
        const hashedPassword = await bcrypt.hash(password, 10); // Jelszó hash-elése 60 charakter hosszúra
        try {
            const newUser = await userModel.create({ email, password: hashedPassword, name, phone, profileimage });
            res.status(201).json(newUser);
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                res.status(400).json({ error: 'Ez az email cím már létezik' });
                return;
            }
            console.error('Error creating user:', error);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    },

    // Login
    async login(req, res) {
        const { email, password } = req.body;
        try {
            const user = await userModel.getByEmail(email);
            if (!user) {
                res.status(404).json({ error: 'Nincs ilyen felhasználó' });
                return;
            }
            console.log('User found:', user); // Debugging log
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                res.status(401).json({ error: 'Hibás jelszó' });
                return;
            }
            await userModel.updateLastLogin(user.id); // lastlogin frissítése

            const accessToken = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: '10m' });
            const refreshToken = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });

            res.cookie('refreshToken', refreshToken, {
                httpOnly: true, // Csak a szerver férhet hozzá, nem a kliens oldali JavaScript
                secure: false, // Csak HTTPS-en keresztül küldhető
                //  sameSite: 'strict', // CSRF elleni védelem (Cross-Site Request Forgery)
                sameSite: 'lax', // A cookie-t a böngésző minden kérésekor elküldi, de a harmadik fél oldalakról érkező kérések esetén nem
                maxAge: 7 * 24 * 60 * 60 * 1000 // 7 nap
            });

            res.cookie('accessToken', accessToken, {
                httpOnly: true,
                secure: false,
                sameSite: 'lax',
                maxAge: 10 * 60 * 1000 // 10 perc
            });

            res.json({ message: 'Sikeres bejelentkezés' });
        } catch (error) {
            console.error('Error during login:', error);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    },

    async refreshToken(req, res) {
        const refreshToken = req.cookies.refreshToken;
        if (!refreshToken) {
            return res.status(401).json({ error: 'Nincs frissítő token' }); //401 Unauthorized
        }

        jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET, (err, user) => {
            if (err) {
                return res.status(401).json({ error: 'Érvénytelen frissítő token' }); //401 Unauthorized
            }
            const newAccessToken = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: '10m' });

            res.cookie('accessToken', newAccessToken, {
                httpOnly: true,
                secure: false,
                sameSite: 'strict',
                maxAge: 10 * 60 * 1000 // 10 perc
            });
            res.json({ "message": "Sikeres token frissítés" });
        });
    },
    async logout(req, res) {
        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: false,
            sameSite: 'Strict'
        });
        res.clearCookie('accessToken', {
            httpOnly: true,
            secure: false,
            sameSite: 'Strict'
        });
        res.json({ message: 'Sikeres kijelentkezés' });
    },

    async test(req, res) {
        res.json({ message: 'Test endpoint is working!' });
    }
}

export default UserController;