/*
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
*/
import express from 'express';
import path from 'path';
import cookieParser from 'cookie-parser';
import logger from 'morgan';
import { fileURLToPath } from 'url';
import 'dotenv/config';
import cors from 'cors';

//var indexRouter = require('./routes/index');
//var usersRouter = require('./routes/users');
import indexRouter from './routes/index.js';
import usersRouter from './routes/users.js';
import termekekRouter from './routes/termekek.js';
import photoRoutes from './routes/photoRoutes.js'; // Fotókhoz tartozó útvonalak

var app = express();

app.use(cors({
    origin: true, // Engedélyezi minden domain számára
    credentials: true // Engedélyezi a hitelesítő adatok küldését Cookie-kel (pl. a refresh token)
}));
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/termekek', termekekRouter);
app.use('/api/photos', photoRoutes); // Fotókhoz tartozó útvonalak

export default app;
