import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import './styles/site.css';
import { App } from './App';
import { cleanLocation } from './site/routes';

cleanLocation();

const root = createRoot(document.getElementById('root')!);

// The first page renders synchronously: the kit's plain modules (system.js, motion.js, layout.js,
// diagrams/mount.js) run after this one in index.html and bind to the finished page. Every page
// change is a full page load, so they always start on the page they belong to.
flushSync(() => {
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
});
