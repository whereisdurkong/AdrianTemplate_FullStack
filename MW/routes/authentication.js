var express = require("express");
var bcrypt = require("bcrypt");
const router = express.Router();
var Sequelize = require("sequelize");
const nodemailer = require("nodemailer");
const { Op } = require("sequelize");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

// ========================

var knex = require("knex")({
  client: "mssql",
  connection: {
    user: process.env.USER,
    password: process.env.PASSWORD,
    server: process.env.SERVER,
    database: process.env.DATABASE,
    port: parseInt(process.env.APP_SERVER_PORT),
    options: {
      enableArithAbort: true,
    },
  },
});

var db = new Sequelize(
  process.env.DATABASE,
  process.env.USER,
  process.env.PASSWORD,
  {
    host: process.env.SERVER,
    dialect: "mssql",
    port: parseInt(process.env.APP_SERVER_PORT),
  },
);

const { DataTypes } = Sequelize;

function generateEmpId() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let randomPart = "";
  for (let i = 0; i < 6; i++) {
    randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `emp${randomPart}`;
}

router.get("/test", async function (req, res) {
  try {
    const test = await knex("users_master").select("*");
    res.json(test);
  } catch (err) {
    console.log("INTERNAL ERROR: ", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/register", async function (req, res, next) {
  const currentTimestamp = new Date();
  const {
    emp_firstname,
    emp_lastname,
    emp_username,
    emp_password,
    emp_email,
    emp_role,
    emp_position,
    emp_group,
    emp_department,
    is_active,
    current_user,
  } = req.body;

  // Basic validation
  if (
    !emp_firstname ||
    !emp_lastname ||
    !emp_username ||
    !emp_password ||
    !emp_email
  ) {
    return res.status(400).json({ error: "Missing required fields." });
  }

  if (emp_password.length < 8) {
    return res
      .status(400)
      .json({ error: "Password must be at least 8 characters." });
  }

  try {
    // Check username/email aren't already taken
    const existingUser = await knex("users_master")
      .where({ emp_username })
      .orWhere({ emp_email })
      .first();

    if (existingUser) {
      return res
        .status(409)
        .json({ error: "Username or email is already in use." });
    }

    // EMP ID GENERATION
    const EmpIds = await knex("users_master").pluck("emp_id");
    const existingEMPSet = new Set(EmpIds);

    let emp_id;
    let attemptsemp = 0;
    do {
      emp_id = generateEmpId();
      attemptsemp++;
      if (attemptsemp > 10) {
        return res.status(500).json({
          error: "Failed to generate a unique Employee ID, please try again.",
        });
      }
    } while (existingEMPSet.has(emp_id));

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(emp_password, saltRounds);

    await knex("users_master").insert({
      emp_id: emp_id,
      emp_firstname,
      emp_lastname,
      emp_username,
      emp_password: hashedPassword,
      emp_email,
      emp_role: emp_role || null,
      emp_position: emp_position || null,
      emp_group: emp_group || null,
      emp_department: emp_department || null,
      is_active: is_active === undefined ? 1 : is_active ? 1 : 0,
      created_at: currentTimestamp,
    });

    console.log(`@@@ TRIGGERED /register — ${emp_username} by ${current_user}`);
    res.status(200).json({ message: "User registered successfully", emp_id });
  } catch (err) {
    console.log("REGISTER ERROR:", err);
    return res
      .status(500)
      .json({ msg: "Unable to Register user! " + emp_username });
  }
});

// ========================
// LOGIN
// ========================
router.post("/login", async function (req, res) {
  const { user_name, pass_word } = req.body;

  // Basic validation
  if (!user_name || !pass_word) {
    return res
      .status(400)
      .json({ error: "Username/email and password are required." });
  }

  try {
    const identifier = String(user_name).trim();

    // Accept either the username or the email in the same field
    const user = await knex("users_master")
      .where({ emp_username: identifier })
      .orWhere({ emp_email: identifier })
      .first();

    // Same response for "no such user" and "wrong password"
    // so the API doesn't reveal which accounts exist.
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials." });
    }

    const passwordMatches = await bcrypt.compare(pass_word, user.emp_password);
    if (!passwordMatches) {
      return res.status(401).json({ error: "Invalid credentials." });
    }

    // Block deactivated accounts (only after the password is verified)
    if (!user.is_active) {
      return res.status(403).json({
        error: "Your account is inactive. Please contact the administrator.",
      });
    }

    // Never send the password hash back to the client
    const { emp_password, ...safeUser } = user;

    console.log(`@@@ TRIGGERED /login — ${user.emp_username}`);
    return res.status(200).json(safeUser);
  } catch (err) {
    console.log("LOGIN ERROR:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/users", async function (req, res) {
  try {
    const users = await knex("users_master")
      .select(
        "emp_id",
        "emp_firstname",
        "emp_lastname",
        "emp_username",
        "emp_email",
        "emp_role",
        "emp_position",
        "emp_group",
        "emp_department",
        "is_active",
        "created_at",
      )
      .orderBy("emp_firstname");
    res.json(users);
  } catch (err) {
    console.log("USERS ERROR:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/users/:emp_id", async function (req, res) {
  const { emp_id } = req.params;
  const {
    emp_firstname,
    emp_lastname,
    emp_username,
    emp_email,
    emp_role,
    emp_position,
    emp_department,
    is_active,
  } = req.body;

  if (!emp_firstname || !emp_lastname || !emp_username || !emp_email) {
    return res.status(400).json({ error: "Missing required fields." });
  }

  try {
    const existing = await knex("users_master").where({ emp_id }).first();
    if (!existing) {
      return res.status(404).json({ error: "User not found." });
    }

    // Make sure username/email aren't taken by someone else
    const conflict = await knex("users_master")
      .whereNot({ emp_id })
      .andWhere((qb) => {
        qb.where({ emp_username }).orWhere({ emp_email });
      })
      .first();

    if (conflict) {
      return res
        .status(409)
        .json({ error: "Username or email is already in use." });
    }

    await knex("users_master").where({ emp_id }).update({
      emp_firstname,
      emp_lastname,
      emp_username,
      emp_email,
      emp_role: emp_role || null,
      emp_position: emp_position || null,
      emp_department: emp_department || null,
      is_active: is_active ? 1 : 0,
    });

    console.log(`@@@ TRIGGERED /users/:emp_id update — ${emp_username}`);
    res.status(200).json({ message: "User updated successfully" });
  } catch (err) {
    console.log("UPDATE USER ERROR:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
