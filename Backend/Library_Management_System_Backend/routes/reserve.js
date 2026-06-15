
const express = require('express');
const Reserve = require('../model/BookReserve');
const userAuth = require('../middleware/auth');
const Book = require('../model/books');
const reserveRouter = express.Router();

reserveRouter.post('/books/reserve/:bookId', userAuth, async (req, res) => {
  try {
    const bookId = req.params.bookId;
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (book.availableCopies <= 0) {
      return res.status(400).json({ message: 'No copies available for reservation' });
    }

    const alreadyReserved = await Reserve.findOne({
      userId,
      bookId,
      status: 'reserved',
    });

    if (alreadyReserved) {
      return res.status(400).json({ message: 'You have already reserved this book' });
    }

    const reservation = await Reserve.create({
      userId,
      bookId,
    });

    await Book.findByIdAndUpdate(bookId, { $inc: { availableCopies: -1 } });

    res.status(201).json({ message: 'Book reserved successfully', reservation });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});


reserveRouter.get('/books/reserve/my-books', userAuth, async (req, res) => {
  try{
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const reservations = await Reserve.find({ userId, status: 'reserved' }).populate('bookId');

    res.json({ reservations });
  }catch(err){
    res.status(400).json({ message: err.message });
  }
});
reserveRouter.post('/books/reserve/cancel/:reservationId', userAuth, async (req, res) => {
  try {
    const reservation = await Reserve.findById(req.params.reservationId);

    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    if (reservation.status === 'cancelled') {
      return res.status(400).json({ message: 'Reservation is already cancelled' });
    }

    reservation.status = 'cancelled';
    await reservation.save();

    await Book.findByIdAndUpdate(reservation.bookId, { $inc: { availableCopies: 1 } });

    res.json({ message: 'Reservation cancelled successfully' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = reserveRouter;
