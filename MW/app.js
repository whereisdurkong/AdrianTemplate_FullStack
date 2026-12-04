// var createError = require('http-errors');
// var express = require('express');
// var path = require('path');
// var cookieParser = require('cookie-parser');
// var logger = require('morgan');
// var cors = require('cors')
// const bodyParser = require("body-parser");

// require('dotenv').config();

// // //Routes
// var indexRouter = require('./routes/index'); //predefin
// var authRouter = require('./routes/authentication');//predefined
// var assetRouter = require('./routes/assets')
// var assetAnalysisRouter = require('./routes/assetsAnalysis');

// // var requestRouter = require('./routes/request');

// const session = require('express-session');
// var MemoryStore = require('memorystore')(session);

// var app = express();

// // Replace what you have with this:
// app.use('/api/documentation', (req, res, next) => {
// 	const origin = req.headers.origin;
// 	if (origin) {
// 		res.setHeader('Access-Control-Allow-Origin', origin);
// 	}
// 	res.setHeader('Access-Control-Allow-Credentials', 'true');
// 	res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
// 	next();
// });
// app.use('/api/documentation', express.static(path.join(__dirname, 'documentation')));

// // These lines already exist — keep them unchanged
// app.use('/api/documentation', express.static(path.join(__dirname, 'documentation')));
// app.use('/api/profile', express.static(path.join(__dirname, 'profile')));

// app.use('/api/documentation', express.static(path.join(__dirname, 'documentation')));
// app.use('/api/profile', express.static(path.join(__dirname, 'profile')));
// // view engine setup
// app.set('views', path.join(__dirname, 'views'));
// app.set('view engine', 'jade');

// app.use(logger('dev'));
// app.use(express.json());
// app.use(express.urlencoded({ extended: false }));
// app.use(cookieParser());
// app.use(express.static(path.join(__dirname, 'public')));

// app.use(session({
// 	cookie: { maxAge: 3600000 },
// 	store: new MemoryStore({
// 		checkPeriod: 3600000
// 	}),
// 	resave: false,
// 	secret: 'LCMC_COR',
// 	saveUninitialized: false,
// }))

// var whitelist = [
// 	'http://localhost:3009',
// 	'http://127.0.0.1:3009/',
// 	'http://localhost',
// 	'https://192.168.44.26:443',
// 	'https://192.168.44.26:444',
// 	'http://192.168.44.26',
// 	'http://192.168.44.26:3009',
// 	'http://192.168.4.252:3009',
// 	'http://192.168.4.252:5009'
// ];

// var corsOptions = {
// 	origin: function (origin, callback) {
// 		if (whitelist.indexOf(origin) !== -1) {
// 			callback(null, true);
// 		} else {
// 			callback(null, false);
// 		}
// 	},
// 	methods: ['GET', 'PUT', 'POST', 'DELETE', 'OPTIONS'],
// 	optionsSuccessStatus: 200, // some legacy browsers (IE11, various SmartTVs) choke on 204
// 	credentials: true, //Credentials are cookies, authorization headers or TLS client certificates.
// 	allowedHeaders: [
// 		'Content-Type',
// 		'Authorization',
// 		'X-Requested-With',
// 		'device-remember-token',
// 		'Access-Control-Allow-Origin',
// 		'Origin',
// 		'Accept',
// 		'app_id ',
// 		'user',
// 		'password ',
// 	],
// };

// app.use(cors(corsOptions));

// //calling of routes
// app.use('/', indexRouter);
// app.use('/api/authentication', authRouter);
// app.use('/api/assets', assetRouter);
// app.use('/api/assetsAnalysis', assetAnalysisRouter);

// app.set('trust proxy', true);

// // // catch 404 and forward to error handler
// // app.use(function(req, res, next) {
// //   next(createError(404));
// // });

// // // error handler
// // app.use(function(err, req, res, next) {
// //   // set locals, only providing error in development
// //   res.locals.message = err.message;
// //   res.locals.error = req.app.get('env') === 'development' ? err : {};

// //   // render the error page
// //   res.status(err.status || 500);
// //   res.render('error');
// // });

// module.exports = app;

var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var logger = require("morgan");
var cors = require("cors");
var createError = require("http-errors");

require("dotenv").config();

// Routes
var authRouter = require("./routes/authentication"); // predefined

const session = require("express-session");
var MemoryStore = require("memorystore")(session);

var app = express();

// view engine setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "jade");

app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

var whitelist = [
  "http://localhost:3137",
  "http://127.0.0.1:3009/",
  "http://localhost",
  "https://192.168.44.26:443",
  "https://192.168.44.26:444",
  "http://192.168.44.26",
  "http://192.168.44.26:3009",
  "http://192.168.4.252:3009",
  "http://192.168.4.252:5009",
];

var corsOptions = {
  origin: function (origin, callback) {
    if (whitelist.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(null, false);
    }
  },
  methods: ["GET", "PUT", "POST", "DELETE", "OPTIONS"],
  optionsSuccessStatus: 200,
  credentials: true,
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "device-remember-token",
    "Access-Control-Allow-Origin",
    "Origin",
    "Accept",
    "app_id ",
    "user",
    "password ",
  ],
};

app.use(cors(corsOptions)); // <-- now runs BEFORE session

app.use(
  session({
    cookie: { maxAge: 3600000 },
    store: new MemoryStore({
      checkPeriod: 3600000,
    }),
    resave: false,
    secret: process.env.SESSION_SECRET,
    saveUninitialized: false,
  }),
);

// calling of routes
app.use("/api/authentication", authRouter);

app.set("trust proxy", true);

module.exports = app;
