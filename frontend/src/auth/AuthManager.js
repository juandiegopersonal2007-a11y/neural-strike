import NetworkManager from '../network/NetworkManager.js';
import { ASSETS } from '../config/Assets.js';

export default class AuthManager {
    constructor(uiContainer) {
        this.container = uiContainer;
        this.selectedSkin = 'soldier_1';
        this.selectedTeam = 'blue';
        this.authEl = null;
        this.menuEl = null;
        this.renderLogin();
    }

    renderLogin() {
        this.authEl?.remove();
        this.menuEl?.remove();

        const wrapper = document.createElement('div');
        wrapper.innerHTML = `
            <div id="auth-overlay" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.9); display:flex; justify-content:center; align-items:center; z-index:1000; color:white; font-family:sans-serif;">
                <div style="background:#222; padding:40px; border-radius:10px; text-align:center; width: 300px; border: 1px solid #444; box-shadow: 0 0 20px rgba(255, 68, 68, 0.2);">
                    <h1 style="color:#ff4444; margin-bottom: 20px; font-weight: 800; letter-spacing: 2px;">NEON ARENA</h1>
                    <div style="color:#9aa3b2; font-size:12px; margin-top:-12px; margin-bottom:14px;">Inicia sesión para jugar</div>
                    
                    <div id="login-form">
                        <input type="email" id="email" placeholder="Email" style="width:100%; padding:10px; margin:5px 0; background:#333; border:1px solid #555; color:white; border-radius:4px;">
                        <input type="password" id="password" placeholder="Password" style="width:100%; padding:10px; margin:5px 0; background:#333; border:1px solid #555; color:white; border-radius:4px;">
                        <button id="btn-login" style="width:100%; padding:10px; margin-top:10px; background:linear-gradient(45deg, #ff4444, #cc0000); border:none; color:white; cursor:pointer; font-weight:bold; border-radius:4px; transition: 0.3s;">LOGIN</button>
                        <p style="margin-top:10px; font-size:12px; color:#888;">No account? <a href="#" id="link-register" style="color:#ff4444;">Register</a></p>
                    </div>

                    <div id="register-form" style="display:none;">
                        <input type="text" id="reg-username" placeholder="Username" style="width:100%; padding:10px; margin:5px 0; background:#333; border:1px solid #555; color:white; border-radius:4px;">
                        <input type="email" id="reg-email" placeholder="Email" style="width:100%; padding:10px; margin:5px 0; background:#333; border:1px solid #555; color:white; border-radius:4px;">
                        <input type="password" id="reg-password" placeholder="Password" style="width:100%; padding:10px; margin:5px 0; background:#333; border:1px solid #555; color:white; border-radius:4px;">
                        <button id="btn-register" style="width:100%; padding:10px; margin-top:10px; background:linear-gradient(45deg, #4444ff, #0000cc); border:none; color:white; cursor:pointer; font-weight:bold; border-radius:4px; transition: 0.3s;">REGISTER</button>
                        <p style="margin-top:10px; font-size:12px; color:#888;">Has account? <a href="#" id="link-login" style="color:#4444ff;">Login</a></p>
                    </div>

                    <div id="auth-status" style="margin-top:10px; color:red; height:20px; font-size: 14px;"></div>
                </div>
            </div>
        `;
        this.authEl = wrapper.firstElementChild;
        this.container.appendChild(this.authEl);

        this.bindEvents();
    }

    bindEvents() {
        const loginForm = document.getElementById('login-form');
        const registerForm = document.getElementById('register-form');
        const status = document.getElementById('auth-status');

        document.getElementById('link-register').onclick = (e) => {
            e.preventDefault();
            loginForm.style.display = 'none';
            registerForm.style.display = 'block';
        };

        document.getElementById('link-login').onclick = (e) => {
            e.preventDefault();
            registerForm.style.display = 'none';
            loginForm.style.display = 'block';
        };

        document.getElementById('btn-login').onclick = async () => {
            const email = document.getElementById('email').value;
            const pass = document.getElementById('password').value;
            try {
                status.style.color = 'yellow';
                status.innerText = 'Logging in...';
                const user = await NetworkManager.login(email, pass);
                this.renderMainMenu(user);
            } catch (err) {
                status.style.color = 'red';
                status.innerText = err.message;
            }
        };

        document.getElementById('btn-register').onclick = async () => {
            const user = document.getElementById('reg-username').value;
            const email = document.getElementById('reg-email').value;
            const pass = document.getElementById('reg-password').value;
            try {
                status.style.color = 'yellow';
                status.innerText = 'Registering...';
                const userData = await NetworkManager.register(email, pass, user);
                this.renderMainMenu(userData);
            } catch (err) {
                status.style.color = 'red';
                status.innerText = err.message;
            }
        };
    }

    renderMainMenu(user) {
        const skinsHtml = Object.entries(ASSETS.skins).map(([key, skin]) => `
            <div class="skin-card" data-skin="${key}" style="
                border: 2px solid ${this.selectedSkin === key ? '#ff4444' : '#444'}; 
                padding: 10px; margin: 5px; 
                cursor: pointer; 
                display: inline-block; 
                width: 80px;
                background: #333;
                border-radius: 8px;
            ">
                <div style="width:60px; height:60px; background-color: #${skin.color.toString(16)}; margin: 0 auto; border-radius: 50%;"></div>
                <div style="margin-top:5px; font-size:10px;">${skin.name}</div>
            </div>
        `).join('');

        this.authEl?.remove();
        this.menuEl?.remove();

        const wrapper = document.createElement('div');
        wrapper.innerHTML = `
            <div id="main-menu" style="
                position:fixed; top:0; left:0; width:100%; height:100%; 
                background: radial-gradient(circle at center, #222, #000); 
                display:flex; flex-direction: column; justify-content:center; align-items:center; 
                z-index:1000; color:white; font-family:'Segoe UI', sans-serif;
            ">
                <h1 style="font-size: 3rem; text-transform: uppercase; letter-spacing: 5px; margin-bottom: 20px;">
                    <span style="color: #ff4444;">NEON</span> ARENA
                </h1>
                
                <div style="background: rgba(0,0,0,0.5); padding: 20px; border-radius: 15px; text-align: center; border: 1px solid #444;">
                    <h2 style="margin: 0 0 10px 0;">Hola, ${user.username}</h2>
                    <p style="color: #aaa; margin-bottom: 20px;">Monedas: ${user.coins}</p>
                    
                    <h3 style="margin-bottom: 10px; border-bottom: 1px solid #444; padding-bottom: 5px;">Elige tu skin</h3>
                    <div id="skin-selector" style="display: flex; flex-wrap: wrap; justify-content: center; max-width: 400px;">
                        ${skinsHtml}
                    </div>

                    <h3 style="margin: 20px 0 10px 0; border-bottom: 1px solid #444; padding-bottom: 5px;">Elige tu equipo</h3>
                    <div id="team-selector" style="display:flex; gap:10px; justify-content:center;">
                        <button id="team-blue" style="padding:10px 14px; background:${this.selectedTeam === 'blue' ? '#1e90ff' : '#222'}; color:white; border:1px solid #555; border-radius:6px; cursor:pointer;">ALPHA</button>
                        <button id="team-red" style="padding:10px 14px; background:${this.selectedTeam === 'red' ? '#ff4444' : '#222'}; color:white; border:1px solid #555; border-radius:6px; cursor:pointer;">BRAVO</button>
                    </div>

                    <h3 style="margin: 20px 0 10px 0; border-bottom: 1px solid #444; padding-bottom: 5px;">Elige el mapa</h3>
                    <select id="map-select" style="padding: 10px; background: #333; color: white; border: 1px solid #555; width: 200px; border-radius: 4px;">
                        <option value="urban">Urban City</option>
                        <option value="industrial">Industrial Factory</option>
                        <option value="desert">Desert Ops</option>
                        <option value="scifi">Space Station</option>
                    </select>

                    <br><br>
                    <button id="btn-play" style="
                        padding: 15px 40px; font-size: 1.2rem; background: #ff4444; color: white; border: none; 
                        border-radius: 5px; cursor: pointer; font-weight: bold; letter-spacing: 2px;
                        box-shadow: 0 0 15px rgba(255, 68, 68, 0.4);
                        transition: all 0.2s;
                    ">ENTRAR A LA PARTIDA</button>
                </div>
            </div>
        `;
        this.menuEl = wrapper.firstElementChild;
        this.container.appendChild(this.menuEl);

        const skinCards = document.querySelectorAll('.skin-card');
        skinCards.forEach(card => {
            card.onclick = () => {
                this.selectedSkin = card.dataset.skin;
                skinCards.forEach(c => c.style.borderColor = '#444');
                card.style.borderColor = '#ff4444';
            };
        });

        const btnBlue = document.getElementById('team-blue');
        const btnRed = document.getElementById('team-red');
        const updateTeamUI = () => {
            btnBlue.style.background = this.selectedTeam === 'blue' ? '#1e90ff' : '#222';
            btnRed.style.background = this.selectedTeam === 'red' ? '#ff4444' : '#222';
        };
        btnBlue.onclick = () => { this.selectedTeam = 'blue'; updateTeamUI(); };
        btnRed.onclick = () => { this.selectedTeam = 'red'; updateTeamUI(); };

        document.getElementById('btn-play').onclick = () => {
            const map = document.getElementById('map-select').value;
            user.skin = this.selectedSkin;
            user.map = map;
            user.team = this.selectedTeam;
            
            document.getElementById('main-menu').style.opacity = '0';
            document.getElementById('main-menu').style.transition = 'opacity 0.5s';
            setTimeout(() => {
                document.getElementById('main-menu')?.remove();
                if (this.onAuthComplete) this.onAuthComplete(user);
            }, 500);
        };
    }
}
