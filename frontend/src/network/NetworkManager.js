import { io } from 'socket.io-client';
import config from '../config.js';

class NetworkManager {
    constructor() {
        this.socket = null;
        this.token = localStorage.getItem('token');
        this.user = JSON.parse(localStorage.getItem('user') || 'null');
        this.listeners = new Map();
    }

    dispatch(event, ...args) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(cb => cb(...args));
        }
    }

    async login(email, password) {
        try {
            const res = await fetch(`${config.API_URL}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            this.setSession(data);
            return data.user;
        } catch (err) {
            console.error('Login Failed:', err);
            throw err;
        }
    }

    async register(email, password, username) {
        try {
            const res = await fetch(`${config.API_URL}/api/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, username })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            this.setSession(data);
            return data.user;
        } catch (err) {
            console.error('Register Failed:', err);
            throw err;
        }
    }

    setSession(data) {
        this.token = data.token;
        this.user = data.user;
        localStorage.setItem('token', this.token);
        localStorage.setItem('user', JSON.stringify(this.user));
    }

    logout() {
        this.token = null;
        this.user = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        if (this.socket) this.socket.disconnect();
    }

    connectGame() {
        if (this.socket && this.socket.connected) return;

        this.socket = io(config.API_URL, {
            auth: { token: this.token }
        });

        this.socket.on('connect', () => {
            console.log('Socket Connected:', this.socket.id);
            this.dispatch('connect');
        });

        this.socket.on('connect_error', (err) => {
            console.error('Socket connect_error:', err?.message || err);
            this.logout();
            this.dispatch('connect_error', err);
        });

        this.socket.onAny((event, ...args) => {
            this.dispatch(event, ...args);
        });
    }

    on(event, callback) {
        if (!this.listeners.has(event)) this.listeners.set(event, []);
        this.listeners.get(event).push(callback);
    }

    emit(event, data) {
        if (this.socket && this.socket.connected) {
            this.socket.emit(event, data);
        }
    }
}

export default new NetworkManager();
