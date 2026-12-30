import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import './index.css';

// The embedded Teacher Dashboard links to its home page as "/", which on this address is our own
// site. Inside the frame, open its home page at /live-class-monitor instead of nesting this
// dashboard. Sign-in also goes to "/"; from there, open the teacher page this tab is for.
const isTeacherFrame = window.self !== window.top && window.name === 'teacher-dashboard';
if (isTeacherFrame) {
  const fromSignIn = document.referrer === `${window.location.origin}/login`;
  window.location.replace(fromSignIn ? '/teacher-assign' : '/live-class-monitor');
} else createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
