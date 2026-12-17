const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// Register a new user
public_users.post("/register", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }

  if (isValid(username)) {
    return res.status(409).json({ message: "User already exists!" });
  }

  users.push({ username, password });
  return res.status(201).json({ message: "User successfully registered. Now you can login." });
});

// Synchronous helper endpoint (used internally by Axios calls)
public_users.get('/books', (req, res) => {
  return res.status(200).json(books);
});

// =========================================================================
// Task 10: Get the book list available in the shop (Async/Await + Axios)
// =========================================================================
public_users.get('/', async function (req, res) {
  try {
    const response = await axios.get('http://localhost:5000/books');
    return res.status(200).send(JSON.stringify(response.data, null, 4));
  } catch (error) {
    return res.status(500).json({ 
      message: "Error retrieving book list.", 
      error: error.message 
    });
  }
});

// =========================================================================
// Task 11: Get book details based on ISBN (Async/Await + Axios)
// =========================================================================
public_users.get('/isbn/:isbn', async function (req, res) {
  const isbn = req.params.isbn;
  try {
    const response = await axios.get('http://localhost:5000/books');
    const allBooks = response.data;
    const book = allBooks[isbn];

    if (book) {
      return res.status(200).json(book);
    } else {
      return res.status(404).json({ message: `Book with ISBN ${isbn} not found.` });
    }
  } catch (error) {
    return res.status(500).json({ 
      message: "Error retrieving book by ISBN.", 
      error: error.message 
    });
  }
});

// =========================================================================
// Task 12: Get book details based on Author (Async/Await + Axios)
// =========================================================================
public_users.get('/author/:author', async function (req, res) {
  const author = req.params.author.toLowerCase();
  try {
    const response = await axios.get('http://localhost:5000/books');
    const allBooks = response.data;
    const matchingBooks = Object.values(allBooks).filter(
      (book) => book.author.toLowerCase() === author
    );

    if (matchingBooks.length > 0) {
      return res.status(200).json(matchingBooks);
    } else {
      return res.status(404).json({ message: `No books found by author: ${req.params.author}` });
    }
  } catch (error) {
    return res.status(500).json({ 
      message: "Error retrieving books by author.", 
      error: error.message 
    });
  }
});

// =========================================================================
// Task 13: Get book details based on Title (Async/Await + Axios)
// =========================================================================
public_users.get('/title/:title', async function (req, res) {
  const title = req.params.title.toLowerCase();
  try {
    const response = await axios.get('http://localhost:5000/books');
    const allBooks = response.data;
    const matchingBooks = Object.values(allBooks).filter(
      (book) => book.title.toLowerCase() === title
    );

    if (matchingBooks.length > 0) {
      return res.status(200).json(matchingBooks);
    } else {
      return res.status(404).json({ message: `No books found with title: ${req.params.title}` });
    }
  } catch (error) {
    return res.status(500).json({ 
      message: "Error retrieving books by title.", 
      error: error.message 
    });
  }
});

// Get book review based on ISBN
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];

  if (book) {
    return res.status(200).json(book.reviews);
  } else {
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found.` });
  }
});

module.exports.general = public_users;
