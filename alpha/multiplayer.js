// multiplayer.js



import { firebaseConfig, clearStoredLogs, validateCustomEmoji, generateRoomCode, validateRoomCode } from "./utils.js";
import { qrcode } from "./qrcode.js";



// Wait for DOM to be fully loaded

document.addEventListener("DOMContentLoaded", () => {

  // Initialize Firebase

  if (!firebase.apps.length) {

    firebase.initializeApp(firebaseConfig);

  }



  const DEBUG = true;

  const db = firebase.database();



  // Emojis array

  const emojis = [

    "❌",

    "⭕",

    "❤️",

    "💲",

    "😀",

    "💀",

    "🤖",

    "👽",

    "🐶",

    "😺",

    "💩",

    "🦐",

    "🍕",

    "🍣",

    "🍓",

    "🍤",

    "🌙",

    "☀️",

    "⭐",

    "🚀",

  ];



  // DOM Elements

  const emojiDisplay = document.getElementById("emojiDisplay");

  const emojiToggle = document.getElementById("emojiToggle");

  const emojiModal = document.getElementById("emojiModal");

  const closeEmojiModal = document.getElementById("closeEmojiModal");

  const emojiPicker = document.getElementById("emojiPicker");

  const customEmojiInput = document.getElementById("customEmojiInput");

  const useCustomEmojiBtn = document.getElementById("useCustomEmoji");

  const customEmojiHint = document.querySelector(".custom-emoji-hint");

  const createRoomBtn = document.getElementById("createRoomBtn");

  const joinRoomBtn = document.getElementById("joinRoomBtn");

  const createModule = document.getElementById("createModule");

  const joinModule = document.getElementById("joinModule");

  const roomCodeInput = document.getElementById("roomCodeInput");

  const roomCodeDisplay = document.getElementById("roomCodeDisplay");

  const createStatus = document.getElementById("createStatus");

  const joinStatus = document.getElementById("joinStatus");

  const copyCodeBtn = document.getElementById("copyCodeBtn");

  const pasteCodeBtn = document.getElementById("pasteCodeBtn");

  const copyLinkBtn = document.getElementById("copyLinkBtn");

  const shareLinkBtn = document.getElementById("shareLinkBtn");

  const inviteLinkDisplay = document.getElementById("inviteLinkDisplay");

  const inviteLinkContainer = document.getElementById("inviteLinkContainer");

  const toggleLinkBtn = document.getElementById("toggleLinkBtn");

  const qrCodeBtn = document.getElementById("qrCodeBtn");

  const qrModal = document.getElementById("qrModal");

  const closeQrModal = document.getElementById("closeQrModal");

  const qrCanvas = document.getElementById("qrCanvas");

  const qrRoomCode = document.getElementById("qrRoomCode");

  const emojiSection = document.querySelector(".emoji-section");

  const onlineModeBtn = document.getElementById("onlineModeBtn");

  const onlineOptions = document.getElementById("onlineOptions");



  // The emoji picker only matters for online play, so it stays hidden

  // until the Create or Join room panel is open.

  function syncEmojiVisibility() {

    if (!emojiSection) return;

    const roomOpen =

      (createModule && !createModule.classList.contains("hidden")) ||

      (joinModule && !joinModule.classList.contains("hidden"));

    emojiSection.classList.toggle("hidden", !roomOpen);

  }



  // The online button reveals Create and Join, and tapping it again collapses them.

  function setOnlineOptions(open) {

    if (onlineOptions) onlineOptions.classList.toggle("hidden", !open);

    if (onlineModeBtn) {

      onlineModeBtn.classList.toggle("active", open);

      onlineModeBtn.setAttribute("aria-pressed", open ? "true" : "false");

    }

    syncEmojiVisibility();

  }



  function showOnlineOptions() {

    setOnlineOptions(true);

  }



  if (onlineModeBtn) {

    onlineModeBtn.addEventListener("click", () => {

      const isOpen = onlineOptions && !onlineOptions.classList.contains("hidden");

      setOnlineOptions(!isOpen);

    });

  }



  // Track generated room code

  let generatedRoomCode = null;



  // ============================================

  // SHARE & COPY FUNCTIONALITY WITH DEBUG LOGGING

  // ============================================

  console.log('[SHARE] Module initializing...');

  console.log('[SHARE] Secure context:', window.isSecureContext);

  console.log('[SHARE] Clipboard API available:', !!navigator.clipboard);

  console.log('[SHARE] Share API available:', !!navigator.share);

  console.log('[SHARE] copyLinkBtn found:', !!copyLinkBtn, copyLinkBtn);

  console.log('[SHARE] shareLinkBtn found:', !!shareLinkBtn, shareLinkBtn);



  function setCreateStatusText(text, color) {

    if (!createStatus) return;

    createStatus.textContent = text;

    createStatus.style.color = color;

  }



  // Updates the current room code for sharing

  function setRoomCode(roomCode) {

    console.log('[SHARE] Room code set to:', roomCode);

    generatedRoomCode = roomCode;

  }



  // Generates shareable invitation link

  function generateInviteLink(roomCode) {

    const baseUrl = window.location.origin + window.location.pathname;

    const link = `${baseUrl}?room=${roomCode}`;

    console.log('[SHARE] Generated link:', link);

    return link;

  }



  // Copies invite link to clipboard

  async function copyInviteLink(roomCode) {

    console.log('[SHARE] copyInviteLink() called with roomCode:', roomCode);



    // Check secure context

    if (!window.isSecureContext) {

      console.error('[SHARE] ❌ Not in secure context! Clipboard API requires HTTPS or localhost.');

      setCreateStatusText("Copy needs HTTPS - copy the link manually", "var(--warning)");

      return false;

    }



    // Check clipboard API availability

    if (!navigator.clipboard) {

      console.error('[SHARE] ❌ Clipboard API not available!');

      setCreateStatusText("Copy is not available here - copy the link manually", "var(--danger)");

      return false;

    }



    const link = generateInviteLink(roomCode);



    try {

      console.log('[SHARE] Attempting clipboard write...');

      await navigator.clipboard.writeText(link);

      console.log('[SHARE] ✅ Clipboard write successful!');



      if (copyLinkBtn) {

        const originalText = copyLinkBtn.textContent;

        copyLinkBtn.textContent = "✓ Copied!";

        copyLinkBtn.style.background = "var(--success)";

        setTimeout(() => {

          copyLinkBtn.textContent = originalText;

          copyLinkBtn.style.background = "";

        }, 2000);

      }

      setCreateStatusText("Invite link copied!", "var(--success)");



      return true;

    } catch (error) {

      console.error('[SHARE] ❌ Clipboard write failed:', error);

      console.error('[SHARE] Error name:', error.name);

      console.error('[SHARE] Error message:', error.message);



      setCreateStatusText("Could not copy the link - copy it manually", "var(--danger)");

      return false;

    }

  }



  // Shares invite link using Web Share API

  async function shareInviteLink(roomCode) {

    console.log('[SHARE] shareInviteLink() called with roomCode:', roomCode);



    const link = generateInviteLink(roomCode);

    const hostEmoji = emojiDisplay ? emojiDisplay.textContent : "🎮";



    console.log('[SHARE] Host emoji:', hostEmoji);

    console.log('[SHARE] Share API available:', !!navigator.share);



    if (navigator.share) {

      const shareData = {

        title: "Join my Tic Tac Toe game!",

        text: `Join ${hostEmoji} for a game of Tic Tac Toe! Room code: ${roomCode}`,

        url: link,

      };



      try {

        await navigator.share(shareData);

        console.log('[SHARE] ✅ Share successful!');

        return true;

      } catch (error) {

        if (error.name === "AbortError") {

          console.log('[SHARE] Share cancelled by user');

        } else {

          console.error('[SHARE] ❌ Share failed:', error);

          console.error('[SHARE] Error name:', error.name);

          console.error('[SHARE] Error message:', error.message);

          setCreateStatusText("Sharing failed - copy the link instead", "var(--danger)");

        }

        return false;

      }

    } else {

      console.log('[SHARE] Web Share API not available, falling back to copy');

      return copyInviteLink(roomCode);

    }

  }



  // Show or hide the full invite link. Hidden by default for a cleaner panel.

  function setLinkVisibility(show) {

    if (inviteLinkContainer) inviteLinkContainer.classList.toggle("hidden", !show);

    if (toggleLinkBtn) {

      toggleLinkBtn.classList.toggle("active", show);

      toggleLinkBtn.setAttribute("aria-expanded", show ? "true" : "false");

    }

  }



  // Attach event listeners for copy/share buttons

  if (copyLinkBtn) {

    copyLinkBtn.addEventListener('click', () => {

      if (!generatedRoomCode) {

        setCreateStatusText("Create a room first to get an invite link", "var(--danger)");

        return;

      }



      copyInviteLink(generatedRoomCode);

    });

  }



  if (shareLinkBtn) {

    shareLinkBtn.addEventListener('click', () => {

      if (!generatedRoomCode) {

        setCreateStatusText("Create a room first to share an invite link", "var(--danger)");

        return;

      }



      shareInviteLink(generatedRoomCode);

    });

  }



    if (toggleLinkBtn) {
    toggleLinkBtn.addEventListener('click', () => {
      const isShown = inviteLinkContainer && !inviteLinkContainer.classList.contains("hidden");
      setLinkVisibility(!isShown);
    });
  }

  // QR code modal
  function drawQrCode(text) {
    if (!qrCanvas) return;
    const qr = qrcode(0, "M");
    qr.addData(text);
    qr.make();
    const count = qr.getModuleCount();
    const size = qrCanvas.width;
    const cell = Math.floor(size / (count + 4));
    const offset = Math.floor((size - cell * count) / 2);
    const ctx = qrCanvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#1e1f29";
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) ctx.fillRect(offset + c * cell, offset + r * cell, cell, cell);
      }
    }
  }

  function showQrModal() {
    if (!generatedRoomCode) {
      setCreateStatusText("Create a room first to get a QR code", "var(--danger)");
      return;
    }
    try {
      drawQrCode(generateInviteLink(generatedRoomCode));
      if (qrRoomCode) qrRoomCode.textContent = generatedRoomCode;
      if (qrModal) qrModal.classList.remove("hidden");
    } catch (error) {
      console.error('[QR] ❌ Could not draw QR code:', error);
      setCreateStatusText("Could not make a QR code - use Share instead", "var(--danger)");
    }
  }

  if (qrCodeBtn) qrCodeBtn.addEventListener("click", showQrModal);
  if (closeQrModal) closeQrModal.addEventListener("click", () => {
    if (qrModal) qrModal.classList.add("hidden");
  });
  if (qrModal) qrModal.addEventListener("click", (e) => {
    if (e.target === qrModal) qrModal.classList.add("hidden");
  });

  // #31: Copy room code button. Previously looked up but never wired up.

  if (copyCodeBtn) {

    copyCodeBtn.addEventListener('click', async () => {

      const code = generatedRoomCode || (roomCodeDisplay ? roomCodeDisplay.textContent : "");

      if (!code || code === "XXXX") {

        if (createStatus) {

          createStatus.textContent = "Create a game first to get a room code";

          createStatus.style.color = "var(--danger)";

        }

        return;

      }

      if (!window.isSecureContext || !navigator.clipboard) {

        if (createStatus) {

          createStatus.textContent = "Copy needs HTTPS - the code is " + code;

          createStatus.style.color = "var(--warning)";

        }

        return;

      }

      try {

        await navigator.clipboard.writeText(code);

        const original = copyCodeBtn.innerHTML;

        copyCodeBtn.textContent = "✓";

        setTimeout(() => { copyCodeBtn.innerHTML = original; }, 2000);

        if (createStatus) {

          createStatus.textContent = "Room code copied!";

          createStatus.style.color = "var(--success)";

        }

      } catch (error) {

        console.error('[SHARE] ❌ Copy code failed:', error);

        if (createStatus) {

          createStatus.textContent = "Could not copy - the code is " + code;

          createStatus.style.color = "var(--danger)";

        }

      }

    });

    console.log('[SHARE] ✅ Copy Code event listener attached');

  }



  // #32: Paste room code button. Previously looked up but never wired up.

  if (pasteCodeBtn) {

    pasteCodeBtn.addEventListener('click', async () => {

      if (!navigator.clipboard || !navigator.clipboard.readText) {

        if (joinStatus) {

          joinStatus.textContent = "Clipboard paste is not available here - type the code instead";

          joinStatus.style.color = "var(--danger)";

        }

        return;

      }

      try {

        const text = (await navigator.clipboard.readText() || "").toUpperCase().replace(/[^A-Z0-9]/g, "");

        if (text.length === 4) {

          if (roomCodeInput) {

            roomCodeInput.value = text;

            roomCodeInput.dispatchEvent(new Event("input"));

          }

          if (joinStatus) {

            joinStatus.textContent = "Code pasted - tap Join Game";

            joinStatus.style.color = "var(--success)";

          }

        } else {

          if (joinStatus) {

            joinStatus.textContent = "No 4-character room code found on the clipboard";

            joinStatus.style.color = "var(--danger)";

          }

        }

      } catch (error) {

        console.error('[SHARE] ❌ Paste failed:', error);

        if (joinStatus) {

          joinStatus.textContent = "Clipboard access was blocked - type the code instead";

          joinStatus.style.color = "var(--danger)";

        }

      }

    });

    console.log('[SHARE] ✅ Paste Code event listener attached');

  }



  // ============================================

  // EMOJI SELECTION

  // ============================================



  // Restore persisted emoji selection

  const persistedEmoji = sessionStorage.getItem('currentEmojiSelection');

  if (persistedEmoji && emojiDisplay) {

    emojiDisplay.textContent = persistedEmoji;

  } else if (emojiDisplay && !emojiDisplay.textContent) {

    emojiDisplay.textContent = "❌";

  }



  // Custom emoji input scroll handler

  if (customEmojiInput) {

    customEmojiInput.addEventListener('focus', function () {

      setTimeout(() => {

        customEmojiInput.scrollIntoView({ behavior: 'smooth', block: 'center' });

      }, 300);

    });

  }



  // Initialize emoji picker

  function initEmojiPicker() {

    if (!emojiPicker) return;

    emojiPicker.innerHTML = "";

    emojis.forEach((emoji) => {

      const option = document.createElement("button");

      option.className = "emoji-option";

      option.textContent = emoji;

      option.setAttribute("data-emoji", emoji);

      option.addEventListener("click", (e) => {

        e.preventDefault();

        selectEmoji(emoji);

      });

      emojiPicker.appendChild(option);

    });

  }



  // Select emoji from picker or custom input

  function selectEmoji(emoji) {

    if (emojiDisplay) {

      emojiDisplay.textContent = emoji;

      sessionStorage.setItem('currentEmojiSelection', emoji);

    }

    // If the host already created a room, update the room's host emoji and

    // the saved symbol too, so the guest sees the piece the host picked.

    if (generatedRoomCode && createModule && !createModule.classList.contains("hidden")) {

      sessionStorage.setItem("mySymbol", emoji);

      db.ref("rooms/" + generatedRoomCode + "/hostEmoji").set(emoji).catch((error) => {

        console.warn("[MULTIPLAYER] Could not update host emoji:", error);

      });

    }

    if (emojiModal) {

      emojiModal.classList.add("hidden");

    }

  }



  // Custom emoji input handler

  if (useCustomEmojiBtn) {

    useCustomEmojiBtn.addEventListener("click", () => {

      if (!customEmojiInput) return;

      const input = customEmojiInput.value;

      const validation = validateCustomEmoji(input);

      if (validation.valid) {

        selectEmoji(validation.emoji);

        if (customEmojiHint) {

          customEmojiHint.textContent = "✓ Custom emoji selected!";

          customEmojiHint.style.color = "var(--success)";

        }

        setTimeout(() => {

          if (emojiModal) emojiModal.classList.add("hidden");

          customEmojiInput.value = "";

          if (customEmojiHint) {

            customEmojiHint.textContent = "Paste a single emoji character";

            customEmojiHint.style.color = "var(--info)";

          }

        }, 800);

      } else {

        if (customEmojiHint) {

          customEmojiHint.textContent = "✗ " + validation.error;

          customEmojiHint.style.color = "var(--danger)";

        }

        customEmojiInput.classList.add("shake");

        setTimeout(() => {

          customEmojiInput.classList.remove("shake");

        }, 500);

      }

    });

  }



  // Submit custom emoji on Enter key

  if (customEmojiInput) {

    customEmojiInput.addEventListener("keypress", (e) => {

      if (e.key === "Enter") {

        e.preventDefault();

        if (useCustomEmojiBtn) useCustomEmojiBtn.click();

      }

    });



    customEmojiInput.addEventListener("input", () => {

      if (customEmojiHint) {

        customEmojiHint.textContent = "Paste a single emoji character";

        customEmojiHint.style.color = "var(--info)";

      }

    });

  }



  // Initialize emoji picker

  initEmojiPicker();



  // ============================================

  // URL PARAMETER HANDLING

  // ============================================

  function checkForRoomInURL() {

    const urlParams = new URLSearchParams(window.location.search);

    const roomCode = urlParams.get("room");



    if (roomCode && roomCode.length >= 4) {

      const sanitizedCode = roomCode.toUpperCase().replace(/[^A-Z0-9]/g, "");

      if (sanitizedCode.length === 4) {

        if (emojiDisplay && (!emojiDisplay.textContent || emojiDisplay.textContent === "❌")) {

          emojiDisplay.textContent = "⭕";

        }

        if (joinModule) joinModule.classList.remove("hidden");

        if (createModule) createModule.classList.add("hidden");

        showOnlineOptions();

        if (roomCodeInput) {

          roomCodeInput.value = sanitizedCode;

          roomCodeInput.dispatchEvent(new Event("input"));

        }

        if (joinRoomBtn) {

          joinRoomBtn.textContent = "START GAME";

          joinRoomBtn.classList.add("glow");

        }

        if (createRoomBtn) {

          createRoomBtn.disabled = true;

          createRoomBtn.style.opacity = "0.4";

          createRoomBtn.style.cursor = "not-allowed";

          createRoomBtn.title = "Clear the room code to create a new game";

        }

        if (joinStatus) {

          joinStatus.textContent = "Room code loaded from link.\nReady to join!";

          joinStatus.style.color = "var(--success)";

        }

        window.history.replaceState({}, document.title, window.location.pathname);

        return true;

      }

    }

    return false;

  }



  // Check for room code in URL on page load

  checkForRoomInURL();



  // #15: Best-effort cleanup of stale rooms (older than 24 hours) when the

  // home page loads. Rooms created before timestamps existed have no

  // lastUpdated and are left alone by this sweep.

  (async function cleanupStaleRooms() {

    try {

      const cutoff = Date.now() - 24 * 60 * 60 * 1000;

      const snapshot = await db.ref("rooms").orderByChild("lastUpdated").endAt(cutoff).limitToFirst(50).once("value");

      const rooms = snapshot.val();

      if (!rooms) return;

      const removals = Object.keys(rooms).map((roomCode) => db.ref("rooms/" + roomCode).remove());

      await Promise.all(removals);

      console.log('[CLEANUP] Removed ' + removals.length + ' stale room(s)');

    } catch (error) {

      console.warn('[CLEANUP] Stale-room sweep skipped:', error);

    }

  })();



  // ============================================

  // EMOJI MODAL CONTROLS

  // ============================================



  if (emojiToggle) {

    emojiToggle.addEventListener("click", () => {

      if (emojiModal) emojiModal.classList.remove("hidden");

    });

  }



  if (closeEmojiModal) {

    closeEmojiModal.addEventListener("click", () => {

      if (emojiModal) emojiModal.classList.add("hidden");

    });

  }



  if (emojiModal) {

    emojiModal.addEventListener("click", (e) => {

      if (e.target === emojiModal) {

        emojiModal.classList.add("hidden");

      }

    });

  }



  // ============================================

  // PLAY VS COMPUTER (#41)

  // ============================================

  // The difficulty picker is a modal on the home page. Picking a level

  // stores it and opens the single-player game, which reads it from

  // sessionStorage. The opponent is called "Computer" everywhere, by

  // design (see issue #41).



  const computerBtn = document.getElementById("computerBtn");

  const difficultyModal = document.getElementById("difficultyModal");

  const closeDifficultyModal = document.getElementById("closeDifficultyModal");



  if (computerBtn) {

    computerBtn.addEventListener("click", () => {

      if (difficultyModal) difficultyModal.classList.remove("hidden");

    });

  }



  if (closeDifficultyModal) {

    closeDifficultyModal.addEventListener("click", () => {

      if (difficultyModal) difficultyModal.classList.add("hidden");

    });

  }



  if (difficultyModal) {

    difficultyModal.addEventListener("click", (e) => {

      if (e.target === difficultyModal) {

        difficultyModal.classList.add("hidden");

      }

    });

  }



  document.querySelectorAll(".difficulty-btn").forEach((btn) => {

    btn.addEventListener("click", () => {

      sessionStorage.setItem("computerDifficulty", btn.getAttribute("data-difficulty") || "medium");

      window.location.href = "computer.html";

    });

  });



  // ============================================

  // CREATE / JOIN MODULE TOGGLES

  // ============================================



  // Create room toggle UI: tapping again collapses the create panel.

  if (createRoomBtn) {

    createRoomBtn.addEventListener("click", (e) => {

      if (createModule && !createModule.classList.contains("hidden")) {

        createModule.classList.add("hidden");

        syncEmojiVisibility();

        e.__collapsed = true;

        return;

      }



      if (createModule) createModule.classList.remove("hidden");

      if (joinModule) joinModule.classList.add("hidden");

      syncEmojiVisibility();



      if (joinRoomBtn) joinRoomBtn.disabled = false;

      if (joinStatus) joinStatus.textContent = "";

      if (roomCodeInput) roomCodeInput.value = "";



      if (createRoomBtn) {

        createRoomBtn.disabled = false;

        createRoomBtn.style.opacity = "1";

      }



      if (generatedRoomCode) {

        if (roomCodeDisplay) roomCodeDisplay.textContent = generatedRoomCode;

        if (inviteLinkDisplay) inviteLinkDisplay.textContent = generateInviteLink(generatedRoomCode);

      } else {

        if (roomCodeDisplay) roomCodeDisplay.textContent = "XXXX";

        if (inviteLinkDisplay) inviteLinkDisplay.textContent = "Link will appear here...";

      }

    });

  }



  // #33: No separate reveal listener for Join Game. The join handler below

  // reveals the module on the first click and only validates on a later

  // click, so revealing it no longer flashes a validation error.



  // ============================================

  // CREATE GAME HANDLER

  // ============================================



  if (createRoomBtn) {

    createRoomBtn.addEventListener("click", async (e) => {

      if (e.__collapsed) return;

      if (createRoomBtn.disabled) return;



      const selectedEmoji = emojiDisplay ? emojiDisplay.textContent : "❌";



      if (generatedRoomCode) {

        if (createModule) createModule.classList.remove("hidden");

        return;

      }



      createRoomBtn.disabled = true;



      // #38: Check each generated code against Firebase first. A blind

      // .set() would silently overwrite an active game on a collision.

      let code = null;

      for (let attempt = 0; attempt < 10; attempt++) {

        const candidate = generateRoomCode();

        const existing = await db.ref("rooms/" + candidate).once("value");

        if (!existing.exists()) {

          code = candidate;

          break;

        }

      }

      if (!code) {

        if (createStatus) {

          createStatus.textContent = "Could not find a free room code - please try again";

          createStatus.style.color = "var(--danger)";

        }

        createRoomBtn.disabled = false;

        return;

      }



      // Set the room code for sharing

      setRoomCode(code);



      const firstTurn = Math.random() < 0.5 ? "host" : "guest";



      const roomData = {

        roomCode: code,

        hostJoined: true,

        guestJoined: false,

        hostEmoji: selectedEmoji,

        guestEmoji: null,

        board: { 0: null, 1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null, 8: null },

        turn: firstTurn,

        winner: null,

        scores: { host: 0, guest: 0 },

        createdAt: firebase.database.ServerValue.TIMESTAMP,

        lastUpdated: firebase.database.ServerValue.TIMESTAMP,

      };



      db.ref("rooms/" + code)

        .set(roomData)

        .then(() => {

          if (roomCodeDisplay) roomCodeDisplay.textContent = code;

          if (inviteLinkDisplay) inviteLinkDisplay.textContent = generateInviteLink(code);

          // Keep the button tappable so the create panel can collapse again.

          if (createRoomBtn) {

            createRoomBtn.disabled = false;

            createRoomBtn.style.opacity = "1";

          }

          if (createStatus) {

            createStatus.textContent = `Waiting for opponent... (Player to start: ${firstTurn === "host" ? "You" : "Opponent"})`;

            createStatus.style.color = "var(--warning)";

          }



          sessionStorage.setItem("roomCode", code);

          sessionStorage.setItem("isHost", "true");

          const currentEmoji = emojiDisplay ? emojiDisplay.textContent : selectedEmoji;

          if (currentEmoji !== selectedEmoji) {

            db.ref("rooms/" + code + "/hostEmoji").set(currentEmoji);

          }

          sessionStorage.setItem("mySymbol", currentEmoji);



          const roomRef = db.ref("rooms/" + code);



          roomRef.on("value", (snapshot) => {

            const room = snapshot.val();

            if (room && room.guestJoined && room.guestEmoji) {

              sessionStorage.setItem("opponentSymbol", room.guestEmoji);

              roomRef.off("value");

              setTimeout(() => (window.location.href = "game.html"), 300);

            }

          });

        })

        .catch((err) => {

          console.error("[MULTIPLAYER] ❌ Error creating game:", err);

          if (createStatus) {

            createStatus.textContent = "Error creating game";

            createStatus.style.color = "var(--danger)";

          }

          createRoomBtn.disabled = false;

          generatedRoomCode = null;

        });

    });

  }



  // ============================================

  // JOIN GAME HANDLER

  // ============================================



  if (joinRoomBtn) {

    joinRoomBtn.addEventListener("click", async () => {

      console.log("Join button clicked");

      if (!roomCodeInput) return;



      // #33: First click only reveals the join box. No validation yet.

      if (joinModule && joinModule.classList.contains("hidden")) {

        joinModule.classList.remove("hidden");

        if (createModule) createModule.classList.add("hidden");

        syncEmojiVisibility();

        if (createRoomBtn) {

          createRoomBtn.disabled = false;

          createRoomBtn.style.opacity = "1";

        }

        if (createStatus) createStatus.textContent = "";

        if (joinStatus) joinStatus.textContent = "";

        if (roomCodeInput) roomCodeInput.focus();

        return;

      }



      const code = roomCodeInput.value.trim().toUpperCase();



      // #33: Validate the charset, not just the length. Codes are never

      // generated with I, L, O or 0, so those are invalid, not "not found".

      if (!validateRoomCode(code)) {

        if (joinStatus) {

          joinStatus.textContent = "Please enter a valid 4-character room code (A-Z and 1-9, no I, L, O or 0)";

          joinStatus.style.color = "var(--danger)";

        }

        return;

      }



      if (code.length !== 4) {

        if (joinStatus) {

          joinStatus.textContent = "Please enter a valid 4-character room code";

          joinStatus.style.color = "var(--danger)";

        }

        return;

      }



      joinRoomBtn.disabled = true;

      if (joinStatus) {

        joinStatus.textContent = "Joining...";

        joinStatus.style.color = "var(--info)";

      }



      const selectedEmoji = emojiDisplay ? emojiDisplay.textContent : "⭕";



      try {

        const snapshot = await db.ref("rooms/" + code).once("value");



        if (!snapshot.exists()) {

          if (joinStatus) {

            joinStatus.textContent = "Game not found";

            joinStatus.style.color = "var(--danger)";

          }

          joinRoomBtn.disabled = false;

          return;

        }



        const room = snapshot.val();



        // #35: Do not let the guest join with the host's emoji. The board

        // is role-based now, so the win text no longer breaks, but the two

        // players would still be visually identical except for colour.

        if (selectedEmoji === room.hostEmoji) {

          if (joinStatus) {

            joinStatus.textContent = "That emoji is already taken - please choose a different one";

            joinStatus.style.color = "var(--danger)";

          }

          joinRoomBtn.disabled = false;

          return;

        }



        if (room.guestJoined) {

          if (joinStatus) {

            joinStatus.textContent = "Game is full";

            joinStatus.style.color = "var(--danger)";

          }

          joinRoomBtn.disabled = false;

          return;

        }



        const updateData = {

          guestJoined: true,

          guestEmoji: selectedEmoji,

          lastUpdated: firebase.database.ServerValue.TIMESTAMP,

        };



        if (!room.board) {

          updateData.board = {

            0: null, 1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null, 8: null,

          };

        }



        if (!room.turn) {

          updateData.turn = "host";

        }



        await db.ref("rooms/" + code).update(updateData);



        if (joinStatus) {

          joinStatus.textContent = "Joined! Starting game...";

          joinStatus.style.color = "var(--success)";

        }



        sessionStorage.setItem("roomCode", code);

        sessionStorage.setItem("isHost", "false");

        sessionStorage.setItem("mySymbol", selectedEmoji);

        sessionStorage.setItem("opponentSymbol", room.hostEmoji);



        setTimeout(() => {

          window.location.href = "game.html";

        }, 300);

      } catch (error) {

        console.error("[MULTIPLAYER] ❌ Error joining game:", error);

        if (joinStatus) {

          joinStatus.textContent = "Error joining game";

          joinStatus.style.color = "var(--danger)";

        }

        joinRoomBtn.disabled = false;

      }

    });

  }



  console.log('[SHARE] Multiplayer module fully initialized');

});

