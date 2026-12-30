import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import './index.css';

// After sign-in the embedded Teacher Dashboard goes to "/", which on this address is our own
// site. Inside the frame, send it to the teacher page instead of nesting this dashboard.
const isTeacherFrame = window.self !== window.top && window.name === 'teacher-dashboard';
if (isTeacherFrame) {
  window.location.replace('/teacher-assign');
} else createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
