import { useState, useEffect } from "react";
import BookService from "../service/BookService";
import "./Booklist.css";

function BookList() {
  const [books, setBooks] = useState([]);
  const [editingBook, setEditingBook] = useState(null);
  const [deletingBookId, setDeletingBookId] = useState(null);
  const [borrowingBookId, setBorrowingBookId] = useState(null);
  const [reservingBookId, setReservingBookId] = useState(null);
 
  const [role, setRole] = useState(
    () => localStorage.getItem("role")?.toLowerCase() || ""
  );
  const [showAddForm, setShowAddForm] = useState(false);
  const [newBook, setNewBook] = useState({
    title: "",
    author: "",
    totalCopies: "",
    availableCopies: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [borrowedBookIds, setBorrowedBookIds] = useState(new Set());
  const [reservedBookIds, setReservedBookIds] = useState(new Set());

  useEffect(() => {
    setRole(localStorage.getItem("role")?.toLowerCase() || "");
    loadBooks();
    loadUserBookStatus();
  }, []);

  const normalizeBook = (book) => ({
    ...book,
    totalCopies:
      book.totalCopies ??
      book.totalQuantity ??
      book.totalQty ??
      book.copies ??
      0,
    availableCopies:
      book.availableCopies ??
      book.availableQuantity ??
      book.availableQty ??
      book.availCopies ??
      0,
  });

  const loadBooks = async () => {
    try {
      const data = await BookService.getbooks();
      console.log("Books loaded:", data);
      setBooks(data.books || data || []);
    } catch (loadError) {
      console.error("Error loading books:", loadError);
      setError("Unable to load books. Please try again later.");
    }
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setNewBook((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddClick = () => {
    setEditingBook(null);
    setMessage("");
    setError("");
    setNewBook({
      title: "",
      author: "",
      totalCopies: "",
      availableCopies: "",
    });
    setShowAddForm(true);
  };

  const handleCancelAdd = () => {
    setShowAddForm(false);
    setEditingBook(null);
    setError("");
    setNewBook({
      title: "",
      author: "",
      totalCopies: "",
      availableCopies: "",
    });
  };

  const getBookId = (book) => book?._id || book?.id || ''
  const getBookItemId = (item) => item?.bookId || item?.book?._id || item?._id || item?.id || ''

  const loadUserBookStatus = async () => {
    const userId = localStorage.getItem('userId')
    if (!userId) {
      return
    }

    try {
      const [borrowedResponse, reservedResponse] = await Promise.allSettled([
        BookService.getMyBooks(userId),
        BookService.getreservedbooks(),
      ])

      const borrowedItems =
        borrowedResponse.status === 'fulfilled'
          ? borrowedResponse.value?.books || borrowedResponse.value || []
          : []
      const reservedItems =
        reservedResponse.status === 'fulfilled'
          ? reservedResponse.value?.books || reservedResponse.value || []
          : []

      setBorrowedBookIds(
        new Set(
          borrowedItems
            .map(getBookItemId)
            .filter((id) => typeof id === 'string' && id)
        )
      )
      setReservedBookIds(
        new Set(
          reservedItems
            .map(getBookItemId)
            .filter((id) => typeof id === 'string' && id)
        )
      )
    } catch (statusError) {
      console.error('Failed to load user book status:', statusError)
    }
  }

  const handleEditClick = (book) => {
    setEditingBook(book);
    setShowAddForm(true);
    setError("");
    setMessage("");
    setNewBook({
      title: book.title || "",
      author: book.author || "",
      totalCopies: book.totalCopies ?? "",
      availableCopies: book.availableCopies ?? "",
    });
  };
  
  const handleDeleteClick = async (bookId) => {
    const confirmed = window.confirm("Are you sure you want to delete this book?");
    if (!confirmed) {
      return;
    }

    setDeletingBookId(bookId);
    setError("");
    setMessage("");

    try {
      await BookService.deletebook(bookId);
      setMessage("Book deleted successfully.");
      setDeletingBookId(null);
      loadBooks();
    } catch (deleteError) {
      console.error("Failed to delete book:", deleteError);
      setError(
        deleteError.response?.data?.message ||
          deleteError.message ||
          "Unable to delete book. Please try again."
      );
      setDeletingBookId(null);
    }
  };

  const handleBorrowBook = async (bookId) => {
    if (!bookId) {
      setError("Unable to borrow book: missing book ID.");
      return;
    }

    setBorrowingBookId(bookId);
    setError("");
    setMessage("");

    try {
      await BookService.borrowbook(bookId);
      setMessage("Book borrowed successfully.");
      setBorrowingBookId(null);
      await loadBooks();
      await loadUserBookStatus();
    } catch (borrowError) {
      console.error("Failed to borrow book:", borrowError);
      console.error("Borrow response data:", borrowError.response?.data);
      setError(
        borrowError.response?.data?.message ||
          borrowError.message ||
          "Unable to borrow book. Please try again."
      );
      setBorrowingBookId(null);
    }
  };

  const handleReserveBook = async (bookId) => {
    if (!bookId) {
      setError("Unable to reserve book: missing book ID.");
      return;
    }

    setReservingBookId(bookId);
    setError("");
    setMessage("");

    try {
      await BookService.reservebook(bookId);
      setMessage("Book reserved successfully.");
      setReservingBookId(null);
      await loadBooks();
      await loadUserBookStatus();
    } catch (reserveError) {
      console.error("Failed to reserve book:", reserveError);
      console.error("Reserve response data:", reserveError.response?.data);
      setError(
        reserveError.response?.data?.message ||
          reserveError.message ||
          "Unable to reserve book. Please try again."
      );
      setReservingBookId(null);
    }
  };

  const handleUpdateBook = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!newBook.title.trim() || !newBook.author.trim()) {
      setError("Please enter both title and author.");
      return;
    }

    const payload = {
      title: newBook.title.trim(),
      author: newBook.author.trim(),
      totalCopies: Number(newBook.totalCopies) || 0,
    };

    try {
      await BookService.updatebook(editingBook._id || editingBook.id, payload);
      setMessage("Book updated successfully.");
      setEditingBook(null);
      setNewBook({ title: "", author: "", totalCopies: "", availableCopies: "" });
      setShowAddForm(false);
      loadBooks();
    } catch (updateError) {
      console.error("Failed to update book:", updateError);
      setError(
        updateError.response?.data?.message ||
          updateError.message ||
          "Unable to update book. Please try again."
      );
    }
  };

  const handleAddBook = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!newBook.title.trim() || !newBook.author.trim()) {
      setError("Please enter both title and author.");
      return;
    }

    const availableCopiesValue = Number(newBook.availableCopies);
    const totalCopiesValue = Number(newBook.totalCopies);

    const payload = {
      title: newBook.title.trim(),
      author: newBook.author.trim(),
      totalCopies: totalCopiesValue || 0,
      availableCopies: availableCopiesValue || 0,
      availableQuantity: availableCopiesValue || 0,
      availableQty: availableCopiesValue || 0,
    };

    try {
      await BookService.addbook(payload);
      setMessage("Book added successfully.");
      setNewBook({ title: "", author: "", totalCopies: "", availableCopies: "" });
      setShowAddForm(false);
      loadBooks();
    } catch (addError) {
      console.error("Failed to add book:", addError);
      setError(
        addError.response?.data?.message ||
          addError.message ||
          "Unable to add book. Please try again."
      );
    }
  };

  return (
    <div className="book-list-container">
      <h1 className="book-list-title">Book List</h1>

      {message && <div className="status-message success">{message}</div>}
      {error && <div className="status-message error">{error}</div>}

      {role === "admin" && (
        <button className="btnAdd" onClick={handleAddClick}>
          Add Book
        </button>
      )}

      {showAddForm && (
        <form className="add-book-form" onSubmit={editingBook ? handleUpdateBook : handleAddBook}>
          <div className="form-row">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              name="title"
              value={newBook.title}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-row">
            <label htmlFor="author">Author</label>
            <input
              id="author"
              name="author"
              value={newBook.author}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-row">
            <label htmlFor="totalCopies">Total Copies</label>
            <input
              id="totalCopies"
              name="totalCopies"
              type="number"
              min="0"
              value={newBook.totalCopies}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-actions">
            <button type="submit" className="btnAdd">
              {editingBook ? "Update Book" : "Save Book"}
            </button>
            <button type="button" className="btnCancel" onClick={handleCancelAdd}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {books.length === 0 ? (
        <p>No books available.</p>
      ) : (
        <table border="1" className="book-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>Total Copies</th>
              <th>Available Copies</th>
              {(role === "admin" || role === "user") && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {books.map((book, index) => (
              <tr key={book._id || index}>
                <td>{book.title}</td>
                <td>{book.author}</td>
                <td>{book.totalCopies}</td>
                <td>{book.availableCopies}</td>
                {role === "admin" && (
                  <td>
                    <button className="btnEdit" onClick={() => handleEditClick(book)}>
                      Edit
                    </button>
                    <button className="btnDelete" onClick={() => handleDeleteClick(getBookId(book))}>
                      Delete
                    </button>
                  </td>
                )}
                {role === "user" && (
                  <td>
                    <button
                      className="btnBorrow"
                      onClick={() => handleBorrowBook(getBookId(book))}
                      disabled={Number(book.availableCopies) <= 0 || borrowingBookId === getBookId(book)}
                    >
                      {borrowingBookId === getBookId(book) ? "Borrowing..." : "Borrow"}
                    </button>
                    {Number(book.availableCopies) <= 0 && (
                      <button
                        className="btnReserve"
                        onClick={() => handleReserveBook(getBookId(book))}
                        disabled={
                          reservingBookId === getBookId(book) ||
                          borrowedBookIds.has(getBookId(book)) ||
                          reservedBookIds.has(getBookId(book))
                        }
                        title={
                          borrowedBookIds.has(getBookId(book))
                            ? 'Already borrowed; cannot reserve the same book.'
                            : reservedBookIds.has(getBookId(book))
                            ? 'Already reserved.'
                            : ''
                        }
                      >
                        {reservingBookId === getBookId(book)
                          ? "Reserving..."
                          : borrowedBookIds.has(getBookId(book))
                          ? "Already Borrowed"
                          : reservedBookIds.has(getBookId(book))
                          ? "Already Reserved"
                          : "Reserve"}
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default BookList;
