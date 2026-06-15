import axios from 'axios';

const API_URL = '/api';

axios.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')
    if (token) {
        config.headers = config.headers || {}
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

class BookService {
    getbooks() {
        return axios
            .get(`${API_URL}/books/views`)
            .then((response) => response.data)
            .catch((error) => {
                throw error;
            });
    }
    addbook(bookData) {
        return axios
            .post(`${API_URL}/books/add`, bookData)
            .then((response) => response.data)
            .catch((error) => {
                throw error;
            });
    }
    updatebook(bookId, bookData){
        return axios
            .patch(`${API_URL}/books/update/${bookId}`, bookData)
            .then((response) => response.data)
            .catch((error) => {
                throw error;
            });
    }
    deletebook(bookId){
        return axios
            .delete(`${API_URL}/books/delete/${bookId}`)
            .then((response) => response.data)
            .catch((error) => {
                throw error;
            });
    }
    borrowbook(bookId){
        return axios
            .post(`${API_URL}/books/borrow/${bookId}`)
            .then((response) => response.data)
            .catch((error) => {
                throw error;
            });
    }
    reservebook(bookId){
        return axios
            .post(`${API_URL}/books/reserve/${bookId}`)
            .then((response) => response.data)
            .catch((error) => {
                throw error;
            });
    }
    getreservedbooks(){
        return axios
            .get(`${API_URL}/books/reserve/my-books`)
            .then((response) => response.data)
            .catch((error) => {
                throw error;
            });
    }
    cancelReservation(reservationId, borrowId){
        return axios
            .post(`${API_URL}/books/reserve/cancel/${reservationId}`, { borrowId })
            .then((response) => response.data)
            .catch((error) => {
                throw error;
            });
    }

    returnbook(borrowId){
        return axios
            .post(`${API_URL}/books/return/${borrowId}`)
            .then((response) => response.data)
            .catch((error) => {
                throw error;
            });
    }
    getMyBooks(userId){
        return axios
            .get(`${API_URL}/my-books/${userId}`)
            .then((response) => response.data)
            .catch((error) => {
                throw error;
            });
    }
}
export default new BookService();