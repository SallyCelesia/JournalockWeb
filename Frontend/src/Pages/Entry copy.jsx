import { useState, useRef, useEffect } from "react";
import { useParams } from "react-router-dom";
import { FaMicrophone, FaStop, FaPause, FaPlay, FaLock } from "react-icons/fa";

import Header from '../Components/Header.jsx'
import Button from '../Components/Button.jsx'
import List from '../Components/List.jsx';

const Entry = () => {
  const { year, month, day } = useParams();

  const [inputText, setInputText] = useState("");
  const [entryContents, setEntryContents] = useState([]);
  const [isEncrypted, setIsEncrypted] = useState(false);
  const [passkey, setPasskey] = useState(""); // Kept in memory only during session
  const [edit, setEdit] = useState(false);
  const [hasPasskey, setHasPasskey] = useState(false);

  // Recording states
  const [showRecordDialog, setShowRecordDialog] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordedText, setRecordedText] = useState("");

  const recognitionRef = useRef(null);
  const finalTranscriptRef = useRef("");

  /* ==== FETCHING DATA FROM API ==== */
  useEffect(() => {
    fetchEntryData();
  }, [year, month, day]);

  const fetchEntryData = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/entries/${year}/${month}/${day}`);
      const data = await response.json();
      
      if (data.success && data.entry && data.entry.entries) {
        const textArray = data.entry.entries.text || [];
        setEntryContents(textArray);
        setIsEncrypted(data.entry.isEncrypted || false);
        setHasPasskey(data.hasPasskey || false);
        
        // Clear passkey from memory when page loads
        setPasskey("");
      }
    } 
    catch (error) {
      console.error('Error fetching entry:', error);
    }
  };

  /* ==== SIMPLE ENCRYPTION: btoa ==== */
  const encryptText = (text, passkey) => {
    try {
      // Combine text with passkey and encode to base64
      return btoa(text + passkey);
    } catch (error) {
      console.error('Encryption error:', error);
      throw error;
    }
  };

  /* ==== SIMPLE DECRYPTION: atob ==== */
  const decryptText = (encryptedText, passkey) => {
    try {
      // Decode from base64
      const decoded = atob(encryptedText);
      // Remove passkey from end to get original text
      const originalText = decoded.slice(0, -passkey.length);
      return originalText;
    } catch (error) {
      console.error('Decryption error:', error);
      throw error;
    }
  };

  /* ==== OPEN RECORDING DIALOG ==== */
  const openRecordDialog = () => {
    if (!("webkitSpeechRecognition" in window)) {
      alert("Speech Recognition not supported in this browser");
      return;
    }
    setShowRecordDialog(true);
    setRecordedText("");
    finalTranscriptRef.current = "";
  };

  /* ==== START RECORDING ==== */
  const handleStartRecording = () => {
    if (!recognitionRef.current) {
      const recognition = new window.webkitSpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        let interimTranscript = "";
        let finalTranscript = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          
          if (event.results[i].isFinal) {
            finalTranscript += transcript + " ";
          } else {
            interimTranscript += transcript;
          }
        }

        if (finalTranscript) {
          finalTranscriptRef.current += finalTranscript;
        }

        setRecordedText(finalTranscriptRef.current + interimTranscript);
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'no-speech') {
          console.log('No speech detected');
        } else if (event.error === 'network') {
          alert('Network error occurred. Please check your internet connection.');
        } else {
          alert('Recording error: ' + event.error);
        }
      };

      recognition.onend = () => {
        console.log('Recognition ended');
        if (isRecording && !isPaused) {
          try {
            recognition.start();
          } catch (e) {
            console.log('Recognition restart failed:', e);
          }
        }
      };

      recognitionRef.current = recognition;
    }

    try {
      recognitionRef.current.start();
      setIsRecording(true);
      setIsPaused(false);
    } catch (error) {
      console.error('Failed to start recognition:', error);
    }
  };

  /* ==== PAUSE RECORDING ==== */
  const handlePauseRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsPaused(true);
    }
  };

  /* ==== CONTINUE RECORDING ==== */
  const handleContinueRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
        setIsPaused(false);
      } catch (error) {
        console.error('Failed to continue recognition:', error);
      }
    }
  };

  /* ==== STOP RECORDING ==== */
  const handleStopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      
      const cleanedText = finalTranscriptRef.current.trim();
      setInputText(prev => prev + (prev ? "\n" : "") + cleanedText);
      
      setShowRecordDialog(false);
      setRecordedText("");
      finalTranscriptRef.current = "";
    }
  };

  /* ==== CANCEL RECORDING ==== */
  const handleCancelRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsRecording(false);
    setIsPaused(false);
    setRecordedText("");
    finalTranscriptRef.current = "";
    setShowRecordDialog(false);
  };

  /* ==== SAVE ENTRY ===== */
  const handleSave = async () => {
    if (isEncrypted) {
      alert("Decrypt the previous entries with your passkey, then save the new entry");
      return;
    }

    if (!inputText.trim()) {
      alert("Empty submissions are not accepted");
      return;
    }

    const updatedEntries = [...entryContents, inputText.trim()];
    setEntryContents(updatedEntries);
    setInputText("");

    try {
      await fetch('http://localhost:5000/api/entries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          year,
          month,
          day,
          entries: {
            id: Date.now(),
            text: updatedEntries
          },
          isEncrypted: false,
          passkey: passkey || null
        })
      });
    } catch (error) {
      console.error('Error saving entry:', error);
    }
  };

  /* ==== CLEAR ALL WITH CONFIRMATION ===== */
  const handleClearAll = async () => {
    const confirmClear = window.confirm(
      "Are you sure want to clear all the entries? This will also delete the passkey."
    );

    if (!confirmClear) return;

    setEntryContents([]);
    setIsEncrypted(false);
    setPasskey("");
    setEdit(false);
    setHasPasskey(false);

    try {
      await fetch(`http://localhost:5000/api/entries/${year}/${month}/${day}`, {
        method: 'DELETE'
      });
    } catch (error) {
      console.error('Error clearing entries:', error);
    }
  };

  /* ==== ENCRYPT / DECRYPT ==== */
  const handleEncryptDecrypt = async () => {
    if (entryContents.length === 0) {
      alert("No entries to encrypt");
      return;
    }

    const enteredPass = prompt(isEncrypted ? "Enter passkey to decrypt" : "Create a passkey to encrypt your entries");
    if (!enteredPass) return;

    /* ENCRYPT */
    if (!isEncrypted) {
      try {
        // Encrypt each entry using simple btoa
        const encryptedEntries = entryContents.map(text => encryptText(text, enteredPass));

        setEntryContents(encryptedEntries);
        setPasskey(enteredPass); // Keep in memory for this session
        setIsEncrypted(true);
        setEdit(false);
        setHasPasskey(true);

        // Save to backend (backend will hash the passkey)
        await fetch('http://localhost:5000/api/entries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            year,
            month,
            day,
            entries: {
              id: Date.now(),
              text: encryptedEntries
            },
            isEncrypted: true,
            passkey: enteredPass // Backend will hash this with bcrypt
          })
        });
        
        alert("Entries encrypted successfully! Keep your passkey safe - you'll need it to decrypt.");
      } catch (error) {
        console.error('Error encrypting entry:', error);
        alert('Encryption failed. Please try again.');
      }
    }
    /* DECRYPT */
    else {
      try {
        // Verify passkey with backend first (backend uses bcrypt to verify)
        const verifyResponse = await fetch('http://localhost:5000/api/verify-passkey', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            year,
            month,
            day,
            passkey: enteredPass
          })
        });

        const verifyData = await verifyResponse.json();

        if (!verifyData.success || !verifyData.isMatch) {
          alert("Wrong passkey! Decryption failed.");
          return;
        }

        // Decrypt each entry using simple atob
        const decryptedEntries = entryContents.map(encryptedText => 
          decryptText(encryptedText, enteredPass)
        );

        setEntryContents(decryptedEntries);
        setIsEncrypted(false);
        setPasskey(enteredPass); // Keep in memory

        const combined = decryptedEntries.join("\n");
        setInputText(combined);
        setEdit(true);

        // Save decrypted version
        await fetch('http://localhost:5000/api/entries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            year,
            month,
            day,
            entries: {
              id: Date.now(),
              text: decryptedEntries
            },
            isEncrypted: false,
            passkey: enteredPass
          })
        });

        alert("Entries decrypted successfully!");
      } catch (error) {
        console.error('Error decrypting entry:', error);
        alert('Decryption failed. Make sure you entered the correct passkey.');
      }
    }
  };

  /* ==== EDIT ==== */
  const handleEdit = () => {
    if (isEncrypted) return;
    const combined = entryContents.join("\n");
    setInputText(combined);
    setEdit(true);
  };

  /* ==== UPDATE ==== */
  const handleUpdate = async () => {
    const updatedTexts = inputText.split("\n").filter(text => text.trim());
    
    setEntryContents(updatedTexts);
    setInputText("");
    setEdit(false);

    try {
      await fetch('http://localhost:5000/api/entries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          year,
          month,
          day,
          entries: {
            id: Date.now(),
            text: updatedTexts
          },
          isEncrypted: false,
          passkey: passkey || null
        })
      });
    } catch (error) {
      console.error('Error updating entry:', error);
    }
  };

  /* ==== RENDER ==== */
  return (
    <>
      <Header/>

      <h2 id="entrydateHeading" style={{ textAlign: "start" }}>
        {month} {day}, {year}
        {hasPasskey && <FaLock style={{ marginLeft: '10px', color: '#ffc107', fontSize: '20px' }} />}
      </h2>

      <form id="form" onSubmit={(e) => e.preventDefault()}>
        <div id="formHeader">
          <div className="recordBtn">
            <Button text={<FaMicrophone />} onClick={openRecordDialog} />
          </div>
          <div className="saveBtn">
            {!edit ? (
              <Button
                text="Save"
                onClick={handleSave}
                style={{
                  cursor: isEncrypted ? "not-allowed" : "pointer",
                  opacity: isEncrypted ? 0.5 : 1
                }}
              />
            ) : (
              <Button text="Update" onClick={handleUpdate} />
            )}
          </div>
        </div>

        <div className="inputArea">
          <textarea
            id="textArea"
            placeholder="Enter your journal here.."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
        </div>
      </form>

      {/* RECORDING DIALOG */}
      {showRecordDialog && (
        <div className="dialogOverlay" onClick={handleCancelRecording}>
          <div className="recordDialog" onClick={(e) => e.stopPropagation()}>
            <h2 id="recordDialogHeading">Voice Recording</h2>
            
            <div className="recordingStatus">
              {!isRecording ? (
                <p className="statusText">Ready to record</p>
              ) : isPaused ? (
                <p className="statusText paused">Recording Paused</p>
              ) : (
                <p className="statusText recording">Recording...</p>
              )}
            </div>

            <div className="recordedTextDisplay">
              <p>{recordedText || "Your speech will appear here..."}</p>
            </div>

            <div className="recordControls">
              {!isRecording ? (
                <Button 
                  text={<><FaMicrophone /> Start</>} 
                  onClick={handleStartRecording}
                />
              ) : (
                <>
                  {!isPaused ? (
                    <Button 
                      text={<><FaPause /> Pause</>} 
                      onClick={handlePauseRecording}
                    />
                  ) : (
                    <Button 
                      text={<><FaPlay /> Continue</>} 
                      onClick={handleContinueRecording}
                    />
                  )}
                  
                  <Button 
                    text={<><FaStop /> Stop</>} 
                    onClick={handleStopRecording}
                  />
                </>
              )}
              
              <Button 
                text="Cancel" 
                onClick={handleCancelRecording}
              />
            </div>
          </div>
        </div>
      )}

      {/* DISPLAY */}
      <h2 style={{ textAlign: "center", margin: "20px 0px" }}>
        Journal Entries
      </h2>

      <div className="journalDisplay">
        <div id="journalDisplayHeader">
          <Button
            text={isEncrypted ? "Decrypt" : "Encrypt"}
            onClick={handleEncryptDecrypt}
          />

          {!isEncrypted && (
            <Button text="Edit" onClick={handleEdit} />
          )}

          {!isEncrypted && (
            <Button text="Clear All" onClick={handleClearAll} />
          )}
        </div>

        <div id="journalDisplayContents">
          {isEncrypted && (
            <p className="encryptionNotice">
              🔒 Your entries are encrypted. Click "Decrypt" and enter your passkey to view them.
            </p>
          )}
          
          <ul>
            {entryContents.map((entry, index) => (
              <List key={index} listContent={entry} isEncrypted={isEncrypted} />
            ))}
          </ul>
        </div>
      </div>
    </>
  )
}

export default Entry;