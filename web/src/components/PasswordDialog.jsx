import { useState } from "react";
import { getPassword, setPassword } from "../api.js";

// Shown only when the site owner set APP_PASSWORD in Netlify.
export default function PasswordDialog({ onClose }) {
  const [value, setValue] = useState(getPassword());
  return (
    <div className="dialog-backdrop">
      <form
        className="dialog"
        onSubmit={(e) => {
          e.preventDefault();
          setPassword(value);
          onClose();
        }}
      >
        <h2>Password needed</h2>
        <p>This app is protected. Enter the password set in Netlify (APP_PASSWORD), then send your message again.</p>
        <input type="password" autoFocus value={value} onChange={(e) => setValue(e.target.value)} placeholder="Password" />
        <div className="dialog-actions">
          <button type="button" className="ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="primary">
            Save
          </button>
        </div>
      </form>
    </div>
  );
}
