import { initializeAuth } from "./api/authApi";
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { Provider } from 'react-redux'
import App from './App'
import { store } from './store/store'
import './index.css'
import "./components/common/Modal.css"

const root = document.getElementById('root')

if (!root) {
    throw new Error('Không tìm thấy #root trong index.html')
}

void initializeAuth().then(() => {
    ReactDOM.createRoot(root).render(
        <React.StrictMode>
            <BrowserRouter>
                <Provider store={store}>
                    <App />
                </Provider>
            </BrowserRouter>
        </React.StrictMode>
    )
});
