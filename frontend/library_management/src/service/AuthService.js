import axios from 'axios';

const API_URL = '/api';

class AuthService {
  signUp(userData) {
    return axios
      .post(`${API_URL}/signup`, userData)
      .then((response) => response.data)
      .catch((error) => {
        throw error;
      });
  }

  login(credentials) {
    return axios
      .post(`${API_URL}/login`, credentials)
      .then((response) => response.data)
      .catch((error) => {
        throw error;
      });
  }

  logout() {
    const token = localStorage.getItem('token');
    const config = token
      ? {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      : {};

    return axios
      .post(`${API_URL}/logout`, {}, config)
      .then((response) => response.data)
      .catch((error) => {
        throw error;
      });
  }

  getProfile() {
    const token = localStorage.getItem('token');
    const config = token
      ? {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      : {};

    return axios
      .get(`${API_URL}/profile`, config)
      .then((response) => response.data)
      .catch((error) => {
        throw error;
      });
    }
    
}
export default new AuthService();