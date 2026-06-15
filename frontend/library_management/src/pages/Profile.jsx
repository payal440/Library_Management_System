import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthService from '../service/AuthService'
import BookService from '../service/BookService'
import {useDispatch, useSelector} from "react-redux";
import {loadProfile as loadProfileThunk} from "../Redux/slices/profileSlice";
import './Profile.css'

function Profile() {
  const [profile, setProfile] = useState(null)
  const [borrowedBooks, setBorrowedBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()


  const dispatch = useDispatch();
  const {user ,loading: profileLoading, error: profileError} = useSelector((state) => state.profile);

  useEffect(() => {
     dispatch(loadProfileThunk())
  }, [dispatch])

  const getBorrowId = (item) => {
    if (!item) return null

    const hasReservationKeys = !!(
      item?.reservationId ||
      item?.resId ||
      item?.reservation?._id ||
      item?.reservation?.id
    )

    if (hasReservationKeys) {
      return (
        item?.borrowId ||
        item?.borrow?._id ||
        item?.borrow?.id ||
        item?.book?.borrowId ||
        null
      )
    }

    return (
      item?.borrowId ||
      item?.borrow?._id ||
      item?.borrow?.id ||
      item?.book?.borrowId ||
      item?._id ||
      item?.id ||
      null
    )
  }

  const getReservationId = (item) => {
    return (
      item?.reservationId ||
      item?.resId ||
      item?.reservation?._id ||
      item?.reservation?.id ||
      item?._id ||
      item?.id ||
      null
    )
  }

  const findNestedValue = (obj, matcher, depth = 3) => {
    if (!obj || depth < 0) return null
    if (typeof obj !== 'object') return null

    if (Array.isArray(obj)) {
      for (const item of obj) {
        const result = findNestedValue(item, matcher, depth - 1)
        if (result != null) return result
      }
      return null
    }

    for (const [key, value] of Object.entries(obj)) {
      if (matcher(key) && (typeof value === 'string' || typeof value === 'number')) {
        return value
      }
    }

    for (const value of Object.values(obj)) {
      if (typeof value === 'object') {
        const result = findNestedValue(value, matcher, depth - 1)
        if (result != null) return result
      }
    }

    return null
  }

  const extractBorrowedBooks = (source) => {
    if (!source) return []

    if (Array.isArray(source) && source.length > 0) {
      return source
    }

    const candidateArrays = [
      source?.data,
      source?.data?.data,
      source?.borrowedBooks,
      source?.borrowHistory,
      source?.loans,
      source?.bookLoans,
      source?.borrowRecords,
      source?.reservedBooks,
      source?.reservations,
      source?.reservedRecords,
      source?.activeBorrows,
      source?.activeReservations,
      source?.books,
      source?.history,
      source?.user?.borrowedBooks,
      source?.user?.borrowHistory,
      source?.user?.loans,
      source?.user?.bookLoans,
      source?.user?.borrowRecords,
      source?.user?.reservedBooks,
      source?.user?.reservations,
      source?.user?.reservedRecords,
      source?.user?.activeBorrows,
      source?.user?.activeReservations,
      source?.user?.books,
      source?.user?.history,
    ]

    const merged = []
    const seenIds = new Set()

    const addItem = (item) => {
      if (!item || typeof item !== 'object') return
      const id =
        item?.borrowId ||
        item?.reservationId ||
        item?.resId ||
        item?._id ||
        item?.id ||
        item?.book?._id ||
        item?.borrow?._id ||
        item?.reservation?._id ||
        JSON.stringify(item)
      if (!seenIds.has(id)) {
        seenIds.add(id)
        merged.push(item)
      }
    }

    for (const arr of candidateArrays) {
      if (!Array.isArray(arr) || arr.length === 0) continue
      for (const item of arr) {
        addItem(item)
      }
    }

    if (merged.length > 0) {
      return merged
    }

    if (source?.reservation && typeof source.reservation === 'object') {
      return [source.reservation]
    }

    if (source?.borrow && typeof source.borrow === 'object') {
      return [source.borrow]
    }

    if (
      source?.title ||
      source?.bookTitle ||
      source?.author ||
      source?.book?.title ||
      source?.reservation ||
      source?.borrow ||
      source?.status ||
      source?.reserved
    ) {
      return [source]
    }

    const nestedArray = Object.values(source).find((value) => Array.isArray(value) && value.length > 0)
    if (nestedArray) {
      return nestedArray
    }

    return []
  }

  const getUserId = () => {
    return (
      localStorage.getItem('userId') ||
      profile?._id ||
      profile?.id ||
      profile?.user?._id ||
      profile?.user?.id ||
      ''
    )
  }

  const normalizeStatus = (item, returnedAt, borrowedAt) => {
    const rawStatus =
      item.status ||
      item?.borrow?.status ||
      item?.book?.status ||
      item?.reservation?.status ||
      item?.book?.reservationStatus ||
      findNestedValue(item, (key) => /status|state/i.test(key), 4)

    const statusText = typeof rawStatus === 'string' ? rawStatus.trim().toLowerCase() : ''

    const reservedFlag =
      item.reserved === true ||
      item?.isReserved === true ||
      item?.book?.reserved === true ||
      item?.reservation?.reserved === true ||
      item?.reservation?.status?.toString().toLowerCase() === 'reserved' ||
      statusText === 'reserved' ||
      statusText === 'reserve'

    const borrowedFlag =
      item.borrowed === true ||
      item?.isBorrowed === true ||
      item?.borrow?.borrowed === true ||
      statusText === 'borrowed' ||
      statusText === 'borrow'

    const returnedFlag =
      item.returned === true ||
      item?.isReturned === true ||
      item?.borrow?.returned === true ||
      statusText === 'returned' ||
      statusText === 'return'

    if (reservedFlag) return 'Reserved'
    if (borrowedFlag) return 'Borrowed'
    if (returnedFlag) return 'Returned'
    if (returnedAt) return 'Returned'
    if (borrowedAt) return 'Borrowed'

    return typeof rawStatus === 'string' && rawStatus ? rawStatus : 'N/A'
  }

  const handleCancelReservation = async (item) => {
    const reservationId = getReservationId(item)
    const borrowId = getBorrowId(item)
    if (!reservationId || !borrowId) {
      setError('Unable to cancel reservation: missing reservation or borrow record.')
      return
    }

    setLoading(true)
    setError('')

    try {
      await BookService.cancelReservation(reservationId, borrowId)
      await loadBorrowedBooks()
    } catch (cancelError) {
      console.error('Failed to cancel reservation:', cancelError)
      setError(
        cancelError.response?.data?.message ||
          cancelError.message ||
          'Unable to cancel reservation. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const loadProfile = async () => {
    setLoading(true)
    setError('')

    try {
      const data = await AuthService.getProfile()
      console.log('Profile response:', data)
      const payload = data?.data || data || {}
      const user = payload?.user || payload
      setProfile(user)
      return user
    } catch (profileError) {
      console.error('Failed to load profile:', profileError)
      setError(
        profileError.response?.data?.message ||
          profileError.message ||
          'Unable to load profile. Please try again.'
      )
      return null
    } finally {
      setLoading(false)
    }
  }


 useEffect(() => {
  const initialize = async () => {
    const user = await loadProfile()
    const userId = user?._id || user?.id || getUserId()
    await loadBorrowedBooks(userId)
  }

  initialize()
}, [profile?._id, profile?.id])

  const handleReturnBook = async (item) => {
    const borrowId = getBorrowId(item)
    if (!borrowId) {
      setError('Unable to return book: missing borrow record.')
      return
    }

    setLoading(true)
    setError('')

    try {
      await BookService.returnbook(borrowId)
      await loadBorrowedBooks()
    } catch (returnError) {
      console.error('Failed to return book:', returnError)
      setError(
        returnError.response?.data?.message ||
          returnError.message ||
          'Unable to return book. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }


  const loadBorrowedBooks = async (userIdArg) => {
    const userId = userIdArg || getUserId()
    if (!userId) {
      console.warn('No userId available for borrowed books fetch')
      setBorrowedBooks([])
      return
    }

    try {
      setLoading(true)

      const [borrowedResult, reservedResult] = await Promise.allSettled([
        BookService.getMyBooks(userId),
        BookService.getreservedbooks(),
      ])

      const borrowedBooks = borrowedResult.status === 'fulfilled'
        ? extractBorrowedBooks(borrowedResult.value?.data || borrowedResult.value)
        : []

      const reservedBooks = reservedResult.status === 'fulfilled'
        ? extractBorrowedBooks(reservedResult.value?.data || reservedResult.value)
        : []

      if (borrowedResult.status === 'rejected') {
        console.error('Failed to load borrowed books:', borrowedResult.reason)
      }
      if (reservedResult.status === 'rejected') {
        console.warn('Failed to load reserved books:', reservedResult.reason)
      }

      setBorrowedBooks([...borrowedBooks, ...reservedBooks])
    } catch (err) {
      console.error(err)
      setError('Failed to load books')
    } finally {
      setLoading(false)
    }
  }
  const name =
    profile?.name ||
    profile?.fullName ||
    `${profile?.firstName || ''} ${profile?.lastName || ''}`.trim() ||
    'N/A'
  const email = profile?.email || profile?.user?.email || 'N/A'
  const role = profile?.role || profile?.user?.role || 'user'
  const memberSince = profile?.createdAt || profile?.user?.createdAt || ''

  return (
    <div className="profile-page">
      <div className="profile-card">
        <h1>My Profile</h1>

        {loading ? (
          <p className="profile-text">Loading profile...</p>
        ) : error ? (
          <p className="profile-text error-text">{error}</p>
        ) : (
          <>
            <p className="profile-text">
              Welcome back! Your account is signed in with the role <strong>{role}</strong>.
            </p>

            <div className="profile-details">
              <div className="profile-detail-item">
                <span className="detail-label">Name</span>
                <span className="detail-value">{name}</span>
              </div>
              <div className="profile-detail-item">
                <span className="detail-label">Email</span>
                <span className="detail-value">{email}</span>
              </div>
              <div className="profile-detail-item">
                <span className="detail-label">Role</span>
                <span className="detail-value">{role}</span>
              </div>
              {memberSince && (
                <div className="profile-detail-item">
                  <span className="detail-label">Member Since</span>
                  <span className="detail-value">{new Date(memberSince).toLocaleDateString()}</span>
                </div>
              )}
            </div>

            <div className="borrowed-section">
              <h2>Borrowed Books</h2>
              {borrowedBooks.length === 0 ? (
                <p className="profile-text">No borrowed books found.</p>
              ) : (
                <div className="borrowed-table-wrap">
                  <table className="borrowed-table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Author</th>
                        <th>Status</th>
                        <th>Borrowed At</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {borrowedBooks.map((item, index) => {
                        const borrowId = getBorrowId(item)
                        const bookInfo =
                          item?.book ||
                          item?.bookDetails ||
                          item?.borrow?.book ||
                          item?.book?.book ||
                          item?.book?.data ||
                          item
                        const bookTitle =
                          item.title ||
                          item.bookTitle ||
                          bookInfo.title ||
                          bookInfo.name ||
                          bookInfo.bookTitle ||
                          findNestedValue(item, (key) => /title|name/i.test(key), 4) ||
                          'Unknown'
                        const bookAuthor =
                          item.author ||
                          item.bookAuthor ||
                          bookInfo.author ||
                          bookInfo.writer ||
                          bookInfo.bookAuthor ||
                          findNestedValue(item, (key) => /author|writer|creator/i.test(key), 4) ||
                          'Unknown'
                        const borrowedAt =
                          item.borrowedAt ||
                          item.createdAt ||
                          item?.borrow?.borrowedAt ||
                          bookInfo.borrowedAt ||
                          findNestedValue(item, (key) => /borrow(ed)?At|loanedAt/i.test(key), 4) ||
                          null
                        const returnedAt =
                          item.returnedAt ||
                          item?.borrow?.returnedAt ||
                          bookInfo.returnedAt ||
                          findNestedValue(item, (key) => /returnedAt|returned|returnDate|returnedDate/i.test(key), 4) ||
                          null
                        const status = normalizeStatus(item, returnedAt, borrowedAt)
                        const reservationId = getReservationId(item)
                        const canReturn = status === 'Borrowed' && borrowId
                        const canCancelReserve = status === 'Reserved' && reservationId

                        return (
                          <tr key={item._id || item.id || index}>
                            <td>{bookTitle}</td>
                            <td>{bookAuthor}</td>
                            <td>{status}</td>
                            <td>{borrowedAt ? new Date(borrowedAt).toLocaleDateString() : '-'}</td>
                            <td>
                              {canReturn ? (
                                <button
                                  className="btn-return-profile"
                                  type="button"
                                  onClick={() => handleReturnBook(item)}
                                >
                                  Return Book
                                </button>
                              ) : canCancelReserve ? (
                                <button
                                  className="btn-return-profile btn-cancel-reserve-profile"
                                  type="button"
                                  onClick={() => handleCancelReservation(item)}
                                >
                                  Cancel Reserve
                                </button>
                              ) : (
                                <span className="return-status">{status === 'Returned' ? 'Returned' : '—'}</span>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        <button className="btn-back" type="button" onClick={() => navigate('/books')}>
          Back to Books
        </button>
      </div>
    </div>
  )
}

export default Profile;
