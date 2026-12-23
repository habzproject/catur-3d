(function () {
      'use strict';

      /* ========================================================================
         1. INISIALISASI FIREBASE REALTIME DATABASE
         ======================================================================== */
      let db = null;
      let auth = null;
      let currentUser = null;
      let isLocalGuestSession = false;
      let authMode = 'login';
      let userProfile = {
        displayName: 'PEMAIN',
        photoURL: '',
        avatarPreset: '♛'
      };
      let chatScope = 'global';
      let activeChatRef = null;
      let globalChatPreviewRef = null;
      let lastGlobalChatKey = null;
      let lastRoomChatKey = null;
      let lastChatSendAt = 0;

      try {
        const firebaseConfig = {
          databaseURL: "https://project-by-habz-default-rtdb.asia-southeast1.firebasedatabase.app"
        };
        if (typeof firebase !== 'undefined') {
          if (!firebase.apps.length) {
            firebase.initializeApp(firebaseConfig);
          }
          db = firebase.database();
          if (typeof firebase.auth === 'function') {
            auth = firebase.auth();
          }
        }
      } catch (e) {
        db = null;
        auth = null;
      }

      /* ========================================================================
         2. EFEK SUARA WEB AUDIO API (TANPA URL EKSTERNAL)
         ======================================================================== */
      let soundEnabled = true;
      let audioCtx = null;

      function playSound(type) {
        if (!soundEnabled) return;
        try {
          const AudioContextClass = window.AudioContext || window.webkitAudioContext;
          if (!AudioContextClass) return;
          if (!audioCtx) audioCtx = new AudioContextClass();
          if (audioCtx.state === 'suspended') audioCtx.resume();

          const now = audioCtx.currentTime;
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.connect(gain);
          gain.connect(audioCtx.destination);

          if (type === 'move') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(340, now);
            osc.frequency.exponentialRampToValueAtTime(190, now + 0.08);
            gain.gain.setValueAtTime(0.16, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
            osc.start(now);
            osc.stop(now + 0.09);
          } else if (type === 'capture') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(240, now);
            osc.frequency.exponentialRampToValueAtTime(85, now + 0.14);
            gain.gain.setValueAtTime(0.22, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
            osc.start(now);
            osc.stop(now + 0.15);
          } else if (type === 'win') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.setValueAtTime(554.37, now + 0.1);
            osc.frequency.setValueAtTime(659.25, now + 0.2);
            gain.gain.setValueAtTime(0.16, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
            osc.start(now);
            osc.stop(now + 0.42);
          }
        } catch (e) {}
      }

      /* ========================================================================
         3. RENDER SVG BIDAK CATUR & KEPING CHECKERS 3D COMIC KONTRAS TINGGI
         ======================================================================== */
      let svgUidCounter = 0;

      
        const uid = svgUidCounter;
        const isWhite = (color === 'w');

        const cTop = isWhite ? '#FFFDF8' : '#434956';
        const cMid = isWhite ? '#EDE0C8' : '#232730';
        const cDark = isWhite ? '#C9B592' : '#111318';
        const cRim = isWhite ? '#FFFFFF' : '#7D879C';
        const ink = '#141414';
        const innerLine = isWhite ? '#5C4D3C' : '#9AA4B8';

        if (type === 'c') {
          const gradBody = `ckBody_${uid}`;
          const gradSide = `ckSide_${uid}`;
          const gradGold = `ckGold_${uid}`;

          const ridges = [14, 18, 22, 26, 30, 34, 38, 42, 46, 50]
            .map(x => `<line x1="${x}" y1="32" x2="${x}" y2="43" stroke="${isWhite ? '#9C8768' : '#090A0D'}" stroke-width="1.5" stroke-linecap="round"/>`)
            .join('');

          const kingCrown = isDam
            ? `<defs>
                 <linearGradient id="${gradGold}" x1="0%" y1="0%" x2="0%" y2="100%">
                   <stop offset="0%" stop-color="#FFE066"/>
                   <stop offset="55%" stop-color="#FCC419"/>
                   <stop offset="100%" stop-color="#E67700"/>
                 </linearGradient>
               </defs>
               <path d="M19 32 L21.5 19 L27.5 25 L32 16 L36.5 25 L42.5 19 L45 32 Z" fill="url(#${gradGold})" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
               <rect x="19" y="32" width="26" height="4.2" rx="2" fill="url(#${gradGold})" stroke="${ink}" stroke-width="2.2"/>
               <circle cx="21.5" cy="18.2" r="1.8" fill="#FFF3BF" stroke="${ink}" stroke-width="1.4"/>
               <circle cx="32" cy="15.2" r="2.1" fill="#FFF3BF" stroke="${ink}" stroke-width="1.4"/>
               <circle cx="42.5" cy="18.2" r="1.8" fill="#FFF3BF" stroke="${ink}" stroke-width="1.4"/>`
            : `<ellipse cx="32" cy="27" rx="14.5" ry="11.2" fill="none" stroke="${innerLine}" stroke-width="2.1"/>
               <ellipse cx="32" cy="27" rx="8.5" ry="6.4" fill="${cDark}" stroke="${innerLine}" stroke-width="1.8"/>
               <path d="M16 22 A18 13 0 0 1 44 19" fill="none" stroke="${cRim}" stroke-width="2.4" stroke-linecap="round" opacity="0.85"/>`;

          return `<svg viewBox="0 0 64 64" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${gradBody}" x1="15%" y1="0%" x2="85%" y2="100%">
                <stop offset="0%" stop-color="${cTop}"/>
                <stop offset="55%" stop-color="${cMid}"/>
                <stop offset="100%" stop-color="${cDark}"/>
              </linearGradient>
              <linearGradient id="${gradSide}" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="${cDark}"/>
                <stop offset="35%" stop-color="${cMid}"/>
                <stop offset="75%" stop-color="${cDark}"/>
                <stop offset="100%" stop-color="#090A0D"/>
              </linearGradient>
            </defs>
            <ellipse cx="32" cy="51" rx="24" ry="8.5" fill="rgba(0,0,0,0.42)"/>
            <path d="M10 27 L10 38 A22 16 0 0 0 54 38 L54 27 Z" fill="url(#${gradSide})" stroke="${ink}" stroke-width="2.8" stroke-linejoin="round"/>
            ${ridges}
            <ellipse cx="32" cy="27" rx="22" ry="16.5" fill="url(#${gradBody})" stroke="${ink}" stroke-width="2.8"/>
            <ellipse cx="32" cy="27" rx="18.2" ry="13.4" fill="none" stroke="${cRim}" stroke-width="1.3" opacity="0.65"/>
            ${kingCrown}
          </svg>`;
        }

        const gMain = `pcMain_${uid}`;
        const gBase = `pcBase_${uid}`;
        const gAccent = `pcAcc_${uid}`;

        const defs = `<defs>
          <linearGradient id="${gMain}" x1="18%" y1="5%" x2="88%" y2="95%">
            <stop offset="0%" stop-color="${cTop}"/>
            <stop offset="52%" stop-color="${cMid}"/>
            <stop offset="100%" stop-color="${cDark}"/>
          </linearGradient>
          <linearGradient id="${gBase}" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="${cMid}"/>
            <stop offset="32%" stop-color="${cTop}"/>
            <stop offset="72%" stop-color="${cMid}"/>
            <stop offset="100%" stop-color="${cDark}"/>
          </linearGradient>
          <linearGradient id="${gAccent}" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#FFE066"/>
            <stop offset="100%" stop-color="#E67700"/>
          </linearGradient>
        </defs>`;

        const shadowAndPedestal = (widthTop, widthBot) => {
          const x1T = 32 - widthTop;
          const x2T = 32 + widthTop;
          const x1B = 32 - widthBot;
          const x2B = 32 + widthBot;
          return `
            <ellipse cx="32" cy="57" rx="${widthBot + 2}" ry="4.5" fill="rgba(0,0,0,0.42)"/>
            <path d="M${x1B} 55 L${x1B + 2} 50 L${x2B - 2} 50 L${x2B} 55 Z" fill="url(#${gBase})" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
            <rect x="${x1T}" y="46" width="${widthTop * 2}" height="4.5" rx="2.2" fill="url(#${gBase})" stroke="${ink}" stroke-width="2.4"/>
          `;
        };

        const sculptures = {
          p: `
            ${shadowAndPedestal(13, 16)}
            <path d="M21 46 C22 37, 25 31, 26.5 27 L37.5 27 C39 31, 42 37, 43 46 Z" fill="url(#${gMain})" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
            <rect x="23.5" y="24.5" width="17" height="3.8" rx="1.9" fill="url(#${gBase})" stroke="${ink}" stroke-width="2.3"/>
            <circle cx="32" cy="17.5" r="8.2" fill="url(#${gMain})" stroke="${ink}" stroke-width="2.5"/>
            <path d="M27.5 14.5 A5.5 5.5 0 0 1 33 11.8" fill="none" stroke="${cRim}" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M25.5 43 Q32 41.5 38.5 43" fill="none" stroke="${innerLine}" stroke-width="1.6" stroke-linecap="round"/>
          `,
          r: `
            ${shadowAndPedestal(15, 18)}
            <path d="M20.5 46 L23 24 L41 24 L43.5 46 Z" fill="url(#${gMain})" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
            <line x1="22.2" y1="32" x2="41.8" y2="32" stroke="${innerLine}" stroke-width="1.6"/>
            <line x1="21.4" y1="39" x2="42.6" y2="39" stroke="${innerLine}" stroke-width="1.6"/>
            <line x1="32" y1="24" x2="32" y2="32" stroke="${innerLine}" stroke-width="1.5"/>
            <line x1="27" y1="32" x2="27" y2="39" stroke="${innerLine}" stroke-width="1.5"/>
            <line x1="37" y1="32" x2="37" y2="39" stroke="${innerLine}" stroke-width="1.5"/>
            <path d="M18.5 24 L18.5 13 L23.5 13 L23.5 17 L28.5 17 L28.5 13 L35.5 13 L35.5 17 L40.5 17 L40.5 13 L45.5 13 L45.5 24 Z" fill="url(#${gMain})" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
            <line x1="21" y1="21" x2="43" y2="21" stroke="${cRim}" stroke-width="1.6" stroke-linecap="round"/>
          `,
          n: `
            ${shadowAndPedestal(15, 18)}
            <path d="M20 46 C20 36, 22 27, 25 21 L22 15 L27.5 15.5 L30.5 10.5 L33.5 15 C41 16, 46 21, 46.5 27.5 C46.8 30.5, 43.5 32.5, 39.5 31.5 L35.5 30 C35 34, 38.5 39, 43 46 Z" fill="url(#${gMain})" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M24 22 C21.5 27, 21 34, 22.5 42" fill="none" stroke="${innerLine}" stroke-width="2.1" stroke-linecap="round"/>
            <path d="M26.5 18 C24.5 23, 24 29, 25 35" fill="none" stroke="${cRim}" stroke-width="1.6" stroke-linecap="round"/>
            <circle cx="33.5" cy="19.5" r="2.1" fill="${ink}"/>
            <circle cx="34.1" cy="18.9" r="0.7" fill="#FFFFFF"/>
            <circle cx="43.2" cy="27.2" r="1.3" fill="${ink}"/>
          `,
          b: `
            ${shadowAndPedestal(15, 18)}
            <path d="M20.5 46 C21.5 38, 24.5 33, 25.5 29 L38.5 29 C39.5 33, 42.5 38, 43.5 46 Z" fill="url(#${gMain})" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
            <rect x="22.5" y="26.2" width="19" height="3.8" rx="1.9" fill="url(#${gBase})" stroke="${ink}" stroke-width="2.3"/>
            <path d="M24 26.2 C22 19, 25.5 13, 32 10.5 C38.5 13, 42 19, 40 26.2 Z" fill="url(#${gMain})" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
            <circle cx="32" cy="7.5" r="3.1" fill="url(#${gAccent})" stroke="${ink}" stroke-width="2.2"/>
            <path d="M33.5 15.5 L28.5 21.5" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M26.5 18 A8 8 0 0 1 30.5 13" fill="none" stroke="${cRim}" stroke-width="1.8" stroke-linecap="round"/>
          `,
          q: `
            ${shadowAndPedestal(16, 19)}
            <path d="M20 46 C21.5 37, 24.5 32, 25.5 27 L38.5 27 C39.5 32, 42.5 37, 44 46 Z" fill="url(#${gMain})" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
            <rect x="22" y="24" width="20" height="3.8" rx="1.9" fill="url(#${gBase})" stroke="${ink}" stroke-width="2.3"/>
            <path d="M22.5 24 L17.5 12.5 L24.5 18.5 L28 10.5 L32 18 L36 10.5 L39.5 18.5 L46.5 12.5 L41.5 24 Z" fill="url(#${gMain})" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
            <circle cx="17" cy="11.2" r="2.2" fill="url(#${gAccent})" stroke="${ink}" stroke-width="1.8"/>
            <circle cx="28" cy="9.2" r="2.2" fill="url(#${gAccent})" stroke="${ink}" stroke-width="1.8"/>
            <circle cx="36" cy="9.2" r="2.2" fill="url(#${gAccent})" stroke="${ink}" stroke-width="1.8"/>
            <circle cx="47" cy="11.2" r="2.2" fill="url(#${gAccent})" stroke="${ink}" stroke-width="1.8"/>
            <path d="M24 42 Q32 40 40 42" fill="none" stroke="${innerLine}" stroke-width="1.6" stroke-linecap="round"/>
          `,
          k: `
            ${shadowAndPedestal(16, 19)}
            <path d="M19.5 46 C21 37, 24 31, 25 26.5 L39 26.5 C40 31, 43 37, 44.5 46 Z" fill="url(#${gMain})" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
            <rect x="21.5" y="23.5" width="21" height="3.8" rx="1.9" fill="url(#${gBase})" stroke="${ink}" stroke-width="2.3"/>
            <path d="M22.5 23.5 L20 15.5 L27.5 18 L32 13.5 L36.5 18 L44 15.5 L41.5 23.5 Z" fill="url(#${gMain})" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M30 4.5 H34 V8 H37.5 V11.5 H34 V14.5 H30 V11.5 H26.5 V8 H30 Z" fill="url(#${gAccent})" stroke="${ink}" stroke-width="2.1" stroke-linejoin="round"/>
            <line x1="32" y1="27.5" x2="32" y2="44.5" stroke="${innerLine}" stroke-width="1.7" stroke-linecap="round"/>
          `
        };

        return `<svg viewBox="0 0 64 64" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          ${defs}
          ${sculptures[type] || sculptures.p}
        </svg>`;
      }

      /* ========================================================================
         4A. MESIN CATUR DAMBAS
         ======================================================================== */
      class DambasChessEngine {
        constructor() {
          this.reset();
        }

        reset() {
          const backBlack = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
          const backWhite = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
          this.boardGrid = Array.from({ length: 8 }, () => Array(8).fill(null));

          for (let c = 0; c < 8; c++) {
            this.boardGrid[0][c] = { type: backBlack[c], color: 'b', dam: false };
            this.boardGrid[1][c] = { type: 'p', color: 'b', dam: false };
            this.boardGrid[6][c] = { type: 'p', color: 'w', dam: false };
            this.boardGrid[7][c] = { type: backWhite[c], color: 'w', dam: false };
          }
          this.currentTurn = 'w';
          this.chainSquare = null;
          this.moveList = [];
        }

        inBounds(r, c) {
          return r >= 0 && r < 8 && c >= 0 && c < 8;
        }

        sqToRC(sq) {
          if (!sq || sq.length < 2) return null;
          const c = sq.charCodeAt(0) - 97;
          const r = 8 - parseInt(sq[1], 10);
          return this.inBounds(r, c) ? { r, c } : null;
        }

        rcToSq(r, c) {
          return String.fromCharCode(97 + c) + (8 - r);
        }

        board() {
          return this.boardGrid;
        }

        turn() {
          return this.currentTurn;
        }

        get(sq) {
          const rc = this.sqToRC(sq);
          if (!rc) return null;
          return this.boardGrid[rc.r][rc.c];
        }

        in_check() { return false; }
        in_checkmate() { return false; }
        in_stalemate() { return false; }
        in_draw() { return false; }

        hasNoPieces() {
          let wCount = 0;
          let bCount = 0;
          for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
              const p = this.boardGrid[r][c];
              if (p && p.color === 'w') wCount++;
              if (p && p.color === 'b') bCount++;
            }
          }
          return wCount === 0 || bCount === 0;
        }

        game_over() {
          return this.hasNoPieces() || this.generateAllLegalMoves().length === 0;
        }

        isMandatoryCaptureActive() {
          return false;
        }

        getAllowedDirections(piece) {
          const forwardDir = piece.color === 'w' ? -1 : 1;
          if (piece.dam) {
            return [
              [-1, 0], [1, 0], [0, -1], [0, 1],
              [-1, -1], [-1, 1], [1, -1], [1, 1]
            ];
          }
          return [
            [forwardDir, 0],
            [forwardDir, -1],
            [forwardDir, 1]
          ];
        }

        getPieceCaptures(r, c) {
          const piece = this.boardGrid[r][c];
          if (!piece) return [];
          const moves = [];
          const fromSq = this.rcToSq(r, c);
          const oppColor = piece.color === 'w' ? 'b' : 'w';
          const dirs = this.getAllowedDirections(piece);

          for (const [dr, dc] of dirs) {
            const mr = r + dr;
            const mc = c + dc;
            const lr = r + dr * 2;
            const lc = c + dc * 2;
            if (!this.inBounds(lr, lc)) continue;

            const midCell = this.boardGrid[mr][mc];
            if (midCell && midCell.color === oppColor && this.boardGrid[lr][lc] === null) {
              moves.push({
                from: fromSq,
                to: this.rcToSq(lr, lc),
                captured: midCell.type,
                capturedSq: this.rcToSq(mr, mc),
                flags: 'c'
              });
            }
          }
          return moves;
        }

        getPieceQuietMoves(r, c) {
          const piece = this.boardGrid[r][c];
          if (!piece) return [];
          const moves = [];
          const fromSq = this.rcToSq(r, c);
          const dirs = this.getAllowedDirections(piece);

          for (const [dr, dc] of dirs) {
            const nr = r + dr;
            const nc = c + dc;
            if (this.inBounds(nr, nc) && this.boardGrid[nr][nc] === null) {
              moves.push({
                from: fromSq,
                to: this.rcToSq(nr, nc),
                captured: null,
                flags: 'n'
              });
            }
          }
          return moves;
        }

        generateAllLegalMoves() {
          const allCaptures = [];
          const allQuiet = [];

          if (this.chainSquare) {
            const rc = this.sqToRC(this.chainSquare);
            if (rc) {
              const p = this.boardGrid[rc.r][rc.c];
              if (p && p.color === this.currentTurn) {
                return this.getPieceCaptures(rc.r, rc.c);
              }
            }
            this.chainSquare = null;
          }

          for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
              const p = this.boardGrid[r][c];
              if (!p || p.color !== this.currentTurn) continue;
              const caps = this.getPieceCaptures(r, c);
              if (caps.length > 0) {
                allCaptures.push(...caps);
              }
              allQuiet.push(...this.getPieceQuietMoves(r, c));
            }
          }

          return [...allCaptures, ...allQuiet];
        }

        endChainTurn() {
          if (!this.chainSquare) return false;
          this.chainSquare = null;
          this.currentTurn = this.currentTurn === 'w' ? 'b' : 'w';
          return true;
        }

        moves(opts) {
          const all = this.generateAllLegalMoves();
          if (opts && opts.square) {
            return all.filter(m => m.from === opts.square);
          }
          return all;
        }

        move(moveObj) {
          if (!moveObj || !moveObj.from || !moveObj.to) return null;
          const legal = this.generateAllLegalMoves();
          const chosen = legal.find(m => m.from === moveObj.from && m.to === moveObj.to);
          if (!chosen) return null;

          const fromRC = this.sqToRC(chosen.from);
          const toRC = this.sqToRC(chosen.to);
          const movingPiece = { ...this.boardGrid[fromRC.r][fromRC.c] };

          if (chosen.capturedSq) {
            const capRC = this.sqToRC(chosen.capturedSq);
            this.boardGrid[capRC.r][capRC.c] = null;
          }

          this.boardGrid[fromRC.r][fromRC.c] = null;

          let justPromoted = false;
          if (!movingPiece.dam && ((movingPiece.color === 'w' && toRC.r === 0) || (movingPiece.color === 'b' && toRC.r === 7))) {
            movingPiece.dam = true;
            justPromoted = true;
          }
          this.boardGrid[toRC.r][toRC.c] = movingPiece;

          let keepTurn = false;
          if (chosen.captured && !justPromoted) {
            const nextCaps = this.getPieceCaptures(toRC.r, toRC.c);
            if (nextCaps.length > 0) {
              this.chainSquare = chosen.to;
              keepTurn = true;
            } else {
              this.chainSquare = null;
            }
          } else {
            this.chainSquare = null;
          }

          if (!keepTurn) {
            this.currentTurn = this.currentTurn === 'w' ? 'b' : 'w';
          }

          const record = {
            color: movingPiece.color,
            from: chosen.from,
            to: chosen.to,
            piece: movingPiece.type,
            captured: chosen.captured || null,
            flags: chosen.flags,
            chainContinued: keepTurn
          };
          this.moveList.push(record);
          return record;
        }

        serializeState() {
          const compactRows = this.boardGrid.map(row =>
            row.map(cell => {
              if (!cell) return '.';
              const code = cell.color === 'w' ? cell.type.toUpperCase() : cell.type.toLowerCase();
              return cell.dam ? code + '+' : code;
            }).join(',')
          );
          return JSON.stringify({
            v: 2,
            g: compactRows,
            t: this.currentTurn,
            c: this.chainSquare
          });
        }

        fen() {
          return this.serializeState();
        }

        load(stateStr) {
          try {
            const parsed = typeof stateStr === 'string' ? JSON.parse(stateStr) : stateStr;
            if (parsed && Array.isArray(parsed.g)) {
              this.boardGrid = parsed.g.map(rowStr =>
                rowStr.split(',').map(token => {
                  if (!token || token === '.') return null;
                  const isDam = token.endsWith('+');
                  const ch = isDam ? token.slice(0, -1) : token;
                  const isWhite = ch === ch.toUpperCase();
                  return {
                    type: ch.toLowerCase(),
                    color: isWhite ? 'w' : 'b',
                    dam: isDam
                  };
                })
              );
              this.currentTurn = parsed.t || 'w';
              this.chainSquare = parsed.c || null;
              return true;
            }
          } catch (e) {
            return false;
          }
          return false;
        }
      }

      /* ========================================================================
         4B. MESIN CHECKERS KLASIK
         ======================================================================== */
      class CheckersEngine {
        constructor() {
          this.reset();
        }

        reset() {
          this.boardGrid = Array.from({ length: 8 }, () => Array(8).fill(null));
          for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
              const isDark = ((r + c) % 2 === 1);
              if (!isDark) continue;
              if (r <= 2) {
                this.boardGrid[r][c] = { type: 'c', color: 'b', dam: false };
              } else if (r >= 5) {
                this.boardGrid[r][c] = { type: 'c', color: 'w', dam: false };
              }
            }
          }
          this.currentTurn = 'w';
          this.chainSquare = null;
          this.moveList = [];
        }

        inBounds(r, c) {
          return r >= 0 && r < 8 && c >= 0 && c < 8;
        }

        sqToRC(sq) {
          if (!sq || sq.length < 2) return null;
          const c = sq.charCodeAt(0) - 97;
          const r = 8 - parseInt(sq[1], 10);
          return this.inBounds(r, c) ? { r, c } : null;
        }

        rcToSq(r, c) {
          return String.fromCharCode(97 + c) + (8 - r);
        }

        board() { return this.boardGrid; }
        turn() { return this.currentTurn; }

        get(sq) {
          const rc = this.sqToRC(sq);
          if (!rc) return null;
          return this.boardGrid[rc.r][rc.c];
        }

        in_check() { return false; }
        in_checkmate() { return false; }
        in_stalemate() { return false; }
        in_draw() { return false; }

        hasNoPieces() {
          let wCount = 0;
          let bCount = 0;
          for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
              const p = this.boardGrid[r][c];
              if (p && p.color === 'w') wCount++;
              if (p && p.color === 'b') bCount++;
            }
          }
          return wCount === 0 || bCount === 0;
        }

        game_over() {
          return this.hasNoPieces() || this.generateAllLegalMoves().length === 0;
        }

        isMandatoryCaptureActive() {
          return this.generateAllLegalMoves().some(m => Boolean(m.captured));
        }

        getAllowedDirections(piece) {
          const forwardDir = piece.color === 'w' ? -1 : 1;
          if (piece.dam) {
            return [
              [-1, -1], [-1, 1], [1, -1], [1, 1]
            ];
          }
          return [
            [forwardDir, -1],
            [forwardDir, 1]
          ];
        }

        getPieceCaptures(r, c) {
          const piece = this.boardGrid[r][c];
          if (!piece) return [];
          const moves = [];
          const fromSq = this.rcToSq(r, c);
          const oppColor = piece.color === 'w' ? 'b' : 'w';
          const dirs = this.getAllowedDirections(piece);

          for (const [dr, dc] of dirs) {
            const mr = r + dr;
            const mc = c + dc;
            const lr = r + dr * 2;
            const lc = c + dc * 2;
            if (!this.inBounds(lr, lc)) continue;

            const midCell = this.boardGrid[mr][mc];
            if (midCell && midCell.color === oppColor && this.boardGrid[lr][lc] === null) {
              moves.push({
                from: fromSq,
                to: this.rcToSq(lr, lc),
                captured: midCell.type,
                capturedSq: this.rcToSq(mr, mc),
                flags: 'c'
              });
            }
          }
          return moves;
        }

        getPieceQuietMoves(r, c) {
          const piece = this.boardGrid[r][c];
          if (!piece) return [];
          const moves = [];
          const fromSq = this.rcToSq(r, c);
          const dirs = this.getAllowedDirections(piece);

          for (const [dr, dc] of dirs) {
            const nr = r + dr;
            const nc = c + dc;
            if (this.inBounds(nr, nc) && this.boardGrid[nr][nc] === null) {
              moves.push({
                from: fromSq,
                to: this.rcToSq(nr, nc),
                captured: null,
                flags: 'n'
              });
            }
          }
          return moves;
        }

        generateAllLegalMoves() {
          const allCaptures = [];
          const allQuiet = [];

          if (this.chainSquare) {
            const rc = this.sqToRC(this.chainSquare);
            if (rc) {
              const p = this.boardGrid[rc.r][rc.c];
              if (p && p.color === this.currentTurn) {
                return this.getPieceCaptures(rc.r, rc.c);
              }
            }
            this.chainSquare = null;
          }

          for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
              const p = this.boardGrid[r][c];
              if (!p || p.color !== this.currentTurn) continue;
              const caps = this.getPieceCaptures(r, c);
              if (caps.length > 0) {
                allCaptures.push(...caps);
              } else if (allCaptures.length === 0) {
                allQuiet.push(...this.getPieceQuietMoves(r, c));
              }
            }
          }

          return allCaptures.length > 0 ? allCaptures : allQuiet;
        }

        endChainTurn() {
          if (!this.chainSquare) return false;
          this.chainSquare = null;
          this.currentTurn = this.currentTurn === 'w' ? 'b' : 'w';
          return true;
        }

        moves(opts) {
          const all = this.generateAllLegalMoves();
          if (opts && opts.square) {
            return all.filter(m => m.from === opts.square);
          }
          return all;
        }

        move(moveObj) {
          if (!moveObj || !moveObj.from || !moveObj.to) return null;
          const legal = this.generateAllLegalMoves();
          const chosen = legal.find(m => m.from === moveObj.from && m.to === moveObj.to);
          if (!chosen) return null;

          const fromRC = this.sqToRC(chosen.from);
          const toRC = this.sqToRC(chosen.to);
          const movingPiece = { ...this.boardGrid[fromRC.r][fromRC.c] };

          if (chosen.capturedSq) {
            const capRC = this.sqToRC(chosen.capturedSq);
            this.boardGrid[capRC.r][capRC.c] = null;
          }

          this.boardGrid[fromRC.r][fromRC.c] = null;

          let justPromoted = false;
          if (!movingPiece.dam && ((movingPiece.color === 'w' && toRC.r === 0) || (movingPiece.color === 'b' && toRC.r === 7))) {
            movingPiece.dam = true;
            justPromoted = true;
          }
          this.boardGrid[toRC.r][toRC.c] = movingPiece;

          let keepTurn = false;
          if (chosen.captured && !justPromoted) {
            const nextCaps = this.getPieceCaptures(toRC.r, toRC.c);
            if (nextCaps.length > 0) {
              this.chainSquare = chosen.to;
              keepTurn = true;
            } else {
              this.chainSquare = null;
            }
          } else {
            this.chainSquare = null;
          }

          if (!keepTurn) {
            this.currentTurn = this.currentTurn === 'w' ? 'b' : 'w';
          }

          const record = {
            color: movingPiece.color,
            from: chosen.from,
            to: chosen.to,
            piece: movingPiece.type,
            captured: chosen.captured || null,
            flags: chosen.flags,
            chainContinued: keepTurn
          };
          this.moveList.push(record);
          return record;
        }

        serializeState() {
          const compactRows = this.boardGrid.map(row =>
            row.map(cell => {
              if (!cell) return '.';
              const code = cell.color === 'w' ? 'C' : 'c';
              return cell.dam ? code + '+' : code;
            }).join(',')
          );
          return JSON.stringify({
            v: 3,
            g: compactRows,
            t: this.currentTurn,
            c: this.chainSquare
          });
        }

        fen() {
          return this.serializeState();
        }

        load(stateStr) {
          try {
            const parsed = typeof stateStr === 'string' ? JSON.parse(stateStr) : stateStr;
            if (parsed && Array.isArray(parsed.g)) {
              this.boardGrid = parsed.g.map(rowStr =>
                rowStr.split(',').map(token => {
                  if (!token || token === '.') return null;
                  const isDam = token.endsWith('+');
                  const ch = isDam ? token.slice(0, -1) : token;
                  const isWhite = ch === ch.toUpperCase();
                  return {
                    type: 'c',
                    color: isWhite ? 'w' : 'b',
                    dam: isDam
                  };
                })
              );
              this.currentTurn = parsed.t || 'w';
              this.chainSquare = parsed.c || null;
              return true;
            }
          } catch (e) {
            return false;
          }
          return false;
        }
      }

      function createEngineInstance(ruleType) {
        if (ruleType === 'dambas') {
          return new DambasChessEngine();
        }
        if (ruleType === 'checkers') {
          return new CheckersEngine();
        }
        if (typeof Chess !== 'undefined') {
          return new Chess();
        }
        return new DambasChessEngine();
      }

      /* ========================================================================
         5. STATE GLOBAL PERMAINAN
         ======================================================================== */
      let game = createEngineInstance('classic');
      let gameMode = null;
      let gameRule = 'classic';
      const selectedSetupRules = { '1v1': 'classic', 'mabar': 'classic', 'ai': 'classic' };
      let aiDifficulty = 'medium';
      let aiThinkingTimer = null;
      let boardFlipped = false;
      let whiteName = 'PEMAIN PUTIH';
      let blackName = 'PEMAIN HITAM';
      let pendingPromotionMove = null;
      let selectedSquare = null;
      let draggedFromSquare = null;
      let legalTargets = [];
      let lastMoveSquares = null;
      let hintSquares = null;
      let hintTimeout = null;

      let currentRoomCode = null;
      let roomRef = null;
      let myMabarColor = null;
      let fenHistory = [];
      let isOpponentLeftHandled = false;
      let isCreatingRoom = false;

      /* ========================================================================
         6. NAVIGASI LAYAR & MODAL POPUP
         ======================================================================== */
      function showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
        const target = document.getElementById(screenId);
        if (target) target.classList.add('active');

        if (screenId === 'screenGame') {
          document.body.classList.add('in-game-lock');
        } else {
          document.body.classList.remove('in-game-lock');
        }
      }

      function selectRuleOption(group, ruleVal, btnEl) {
        selectedSetupRules[group] = ruleVal;
        const container = document.querySelector(`.rule-toggle-grid[data-rule-group="${group}"]`);
        if (container) {
          container.querySelectorAll('.rule-btn').forEach(b => b.classList.remove('active-rule'));
        }
        if (btnEl) btnEl.classList.add('active-rule');
      }

      function showComicModal(title, message, buttons) {
        document.getElementById('alertTitle').textContent = title;
        document.getElementById('alertMessage').textContent = message;
        const btnContainer = document.getElementById('alertButtons');
        btnContainer.innerHTML = '';

        const list = (buttons && buttons.length) ? buttons : [{ text: 'MENGERTI', className: 'btn-primary' }];
        list.forEach((b, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `comic-btn btn-block ${b.className || 'btn-secondary'}`;
          if (idx === list.length - 1) btn.style.marginBottom = '0';
          btn.textContent = b.text;
          btn.addEventListener('click', () => {
            closeComicModal();
            if (typeof b.onClick === 'function') b.onClick();
          });
          btnContainer.appendChild(btn);
        });

        document.getElementById('modalAlert').classList.add('show');
      }

      function closeComicModal() {
        document.getElementById('modalAlert').classList.remove('show');
      }

      function openSettingsModal() {
        const btnNew = document.getElementById('btnModalNewGame');
        if (btnNew) {
          btnNew.style.display = (gameMode === 'mabar') ? 'none' : 'inline-flex';
        }
        document.getElementById('modalSettings').classList.add('show');
      }

      function closeSettingsModal() {
        document.getElementById('modalSettings').classList.remove('show');
      }

      function setBoardTheme(themeName, btnEl) {
        const root = document.documentElement;
        const themes = {
          bw:     { light: '#FFFFFF', dark: '#1F242D' },
          green:  { light: '#F5ECD8', dark: '#2E7D32' },
          blue:   { light: '#F5ECD8', dark: '#1E5AA8' },
          brown:  { light: '#F5ECD8', dark: '#7A4928' },
          purple: { light: '#F5ECD8', dark: '#6D28D9' }
        };
        const chosen = themes[themeName] || themes.bw;
        root.style.setProperty('--sq-light', chosen.light);
        root.style.setProperty('--sq-dark', chosen.dark);

        document.querySelectorAll('.theme-option').forEach(b => b.classList.remove('active-theme'));
        if (btnEl) btnEl.classList.add('active-theme');
      }

      function flipBoardView() {
        boardFlipped = !boardFlipped;
        updatePlayerCardsIdentity();
        renderBoard();
        updateGameStatusUI();
      }

      function confirmExitGame() {
        showComicModal(
          'KELUAR KE MENU?',
          'PERTANDINGAN SAAT INI AKAN DIHENTIKAN.',
          [
            {
              text: 'YA, KELUAR',
              className: 'btn-primary',
              onClick: () => exitGameToMenu()
            },
            {
              text: 'LANJUT MAIN',
              className: 'btn-secondary'
            }
          ]
        );
      }

      function exitGameToMenu() {
        if (aiThinkingTimer) clearTimeout(aiThinkingTimer);
        clearHintVisuals();

        if (gameMode === 'mabar' && roomRef) {
          try {
            roomRef.onDisconnect().cancel();
            roomRef.update({ status: 'left' });
            roomRef.off();
          } catch (e) {}
          roomRef = null;
          currentRoomCode = null;
        }

        gameMode = null;
        showScreen('screenMenu');
      }

      /* ========================================================================
         7. LOGIKA RENDER PAPAN 8x8 & BIDAK
         ======================================================================== */
      function renderBoard() {
        const grid = document.getElementById('chessGrid');
        if (!grid) return;
        grid.innerHTML = '';

        const boardMatrix = game.board();
        const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
        const turnColor = game.turn();
        const isCheck = (gameRule !== 'dambas') && game.in_check();

        const mandatorySquares = new Set();
        if (gameRule === 'dambas' && !game.game_over()) {
          const allMoves = game.generateAllLegalMoves();
          if (allMoves.some(m => Boolean(m.captured))) {
            allMoves.forEach(m => {
              if (m.captured) mandatorySquares.add(m.from);
            });
          }
        }

        for (let viewRow = 0; viewRow < 8; viewRow++) {
          for (let viewCol = 0; viewCol < 8; viewCol++) {
            const r = boardFlipped ? (7 - viewRow) : viewRow;
            const c = boardFlipped ? (7 - viewCol) : viewCol;
            const sqName = files[c] + (8 - r);
            const isLight = ((r + c) % 2 === 0);
            const piece = boardMatrix[r][c];

            const sqDiv = document.createElement('div');
            sqDiv.className = 'sq ' + (isLight ? 'light' : 'dark');
            sqDiv.dataset.square = sqName;

            if (mandatorySquares.has(sqName)) sqDiv.classList.add('mandatory-piece');
            if (selectedSquare === sqName) sqDiv.classList.add('selected');
            if (lastMoveSquares && (lastMoveSquares.from === sqName || lastMoveSquares.to === sqName)) {
              sqDiv.classList.add('last-move');
            }
            if (hintSquares) {
              if (hintSquares.from === sqName) sqDiv.classList.add('hint-from');
              if (hintSquares.to === sqName) sqDiv.classList.add('hint-to');
            }
            if (isCheck && piece && piece.type === 'k' && piece.color === turnColor) {
              sqDiv.classList.add('in-check');
            }

            if (viewCol === 0) {
              const rankSpan = document.createElement('span');
              rankSpan.className = 'coord-rank';
              rankSpan.textContent = (8 - r);
              sqDiv.appendChild(rankSpan);
            }
            if (viewRow === 7) {
              const fileSpan = document.createElement('span');
              fileSpan.className = 'coord-file';
              fileSpan.textContent = files[c];
              sqDiv.appendChild(fileSpan);
            }

            if (piece) {
              const pieceWrap = document.createElement('div');
              pieceWrap.className = 'piece-svg-wrap';
              pieceWrap.innerHTML = getComicPieceSVG(piece.color, piece.type, Boolean(piece.dam));

              if ((gameRule === 'dambas' || gameRule === 'checkers') && piece.dam) {
                const damTag = document.createElement('span');
                damTag.className = 'dam-crown-badge';
                damTag.textContent = gameRule === 'checkers' ? 'KING' : 'DAM';
                sqDiv.appendChild(damTag);
              }

              if (canControlColor(piece.color)) {
                pieceWrap.draggable = true;
                pieceWrap.addEventListener('dragstart', (ev) => {
                  draggedFromSquare = sqName;
                  selectSquareForMove(sqName);
                  if (ev.dataTransfer) {
                    ev.dataTransfer.setData('text/plain', sqName);
                  }
                });
                pieceWrap.addEventListener('dragend', () => {
                  draggedFromSquare = null;
                });
              }

              sqDiv.appendChild(pieceWrap);
            }

            if (legalTargets.includes(sqName)) {
              const indicator = document.createElement('div');
              indicator.className = piece ? 'legal-ring' : 'legal-dot';
              sqDiv.appendChild(indicator);
            }

            sqDiv.addEventListener('dragover', (ev) => ev.preventDefault());
            sqDiv.addEventListener('drop', (ev) => {
              ev.preventDefault();
              const fromSq = draggedFromSquare || (ev.dataTransfer && ev.dataTransfer.getData('text/plain'));
              if (fromSq && fromSq !== sqName) {
                tryExecuteMove(fromSq, sqName);
              }
            });

            sqDiv.addEventListener('click', () => handleSquareTap(sqName));
            grid.appendChild(sqDiv);
          }
        }
      }

      function canControlColor(pieceColor) {
        if (game.game_over()) return false;
        if (game.turn() !== pieceColor) return false;
        if (gameMode === 'ai') return pieceColor === 'w';
        if (gameMode === 'mabar') return pieceColor === myMabarColor;
        return true;
      }

      function selectSquareForMove(sqName) {
        selectedSquare = sqName;
        const moves = game.moves({ square: sqName, verbose: true });
        legalTargets = moves.map(m => m.to);
        renderBoard();
      }

      function handleSquareTap(sqName) {
        if (game.game_over()) return;
        if (gameMode === 'ai' && game.turn() === 'b') return;
        if (gameMode === 'mabar' && game.turn() !== myMabarColor) return;

        if (gameRule === 'dambas' && game.chainSquare) {
          if (sqName === game.chainSquare) {
            selectSquareForMove(sqName);
            return;
          }
          if (selectedSquare === game.chainSquare && legalTargets.includes(sqName)) {
            tryExecuteMove(selectedSquare, sqName);
            return;
          }
          selectSquareForMove(game.chainSquare);
          return;
        }

        if (gameRule === 'checkers' && game.chainSquare) {
          if (sqName === game.chainSquare) {
            game.endChainTurn();
            selectedSquare = null;
            legalTargets = [];
            playSound('move');
            renderBoard();
            updateGameStatusUI();
            if (gameMode === 'mabar' && roomRef) {
              roomRef.update({
                fen: game.fen(),
                turn: game.turn(),
                lastMove: lastMoveSquares,
                fenHistory: fenHistory.length ? fenHistory : null
              });
            }
            if (gameMode === 'ai' && !game.game_over() && game.turn() === 'b') {
              scheduleAIMove();
            }
            return;
          }
          if (selectedSquare === game.chainSquare && legalTargets.includes(sqName)) {
            tryExecuteMove(selectedSquare, sqName);
            return;
          }
          selectSquareForMove(game.chainSquare);
          return;
        }

        if (selectedSquare && legalTargets.includes(sqName)) {
          tryExecuteMove(selectedSquare, sqName);
          return;
        }

        const clickedPiece = game.get(sqName);
        if (clickedPiece && clickedPiece.color === game.turn()) {
          if (selectedSquare === sqName) {
            selectedSquare = null;
            legalTargets = [];
            renderBoard();
          } else {
            selectSquareForMove(sqName);
          }
          return;
        }

        selectedSquare = null;
        legalTargets = [];
        renderBoard();
      }

      function openPromotionModal(color, fromSq, toSq) {
        pendingPromotionMove = { from: fromSq, to: toSq };
        document.getElementById('promoIconQ').innerHTML = getComicPieceSVG(color, 'q', false);
        document.getElementById('promoIconR').innerHTML = getComicPieceSVG(color, 'r', false);
        document.getElementById('promoIconB').innerHTML = getComicPieceSVG(color, 'b', false);
        document.getElementById('promoIconN').innerHTML = getComicPieceSVG(color, 'n', false);
        document.getElementById('modalPromotion').classList.add('show');
      }

      function closePromotionModal() {
        document.getElementById('modalPromotion').classList.remove('show');
      }

      function tryExecuteMove(fromSq, toSq, chosenPromotion) {
        if (gameRule === 'classic' && !chosenPromotion) {
          const legalFrom = game.moves({ square: fromSq, verbose: true });
          const isPromoMove = legalFrom.some(m => m.to === toSq && m.flags && m.flags.includes('p'));
          if (isPromoMove) {
            openPromotionModal(game.turn(), fromSq, toSq);
            return false;
          }
        }

        const prevFen = game.fen();
        const moveResult = game.move({
          from: fromSq,
          to: toSq,
          promotion: chosenPromotion || 'q'
        });

        if (!moveResult) {
          selectedSquare = null;
          legalTargets = [];
          renderBoard();
          return false;
        }

        playSound(moveResult.captured ? 'capture' : 'move');

        fenHistory.push(prevFen);
        clearHintVisuals();
        lastMoveSquares = { from: moveResult.from, to: moveResult.to };

        if ((gameRule === 'dambas' || gameRule === 'checkers') && moveResult.chainContinued && game.chainSquare) {
          selectedSquare = game.chainSquare;
          legalTargets = game.moves({ square: game.chainSquare, verbose: true }).map(m => m.to);
        } else {
          selectedSquare = null;
          legalTargets = [];
        }

        if (gameRule === 'dambas' && !game.hasNoPieces() && game.generateAllLegalMoves().length === 0) {
          game.chainSquare = null;
          game.currentTurn = game.currentTurn === 'w' ? 'b' : 'w';
        }

        renderBoard();
        updateGameStatusUI();

        if (gameMode === 'mabar' && roomRef) {
          roomRef.update({
            fen: game.fen(),
            turn: game.turn(),
            lastMove: { from: moveResult.from, to: moveResult.to },
            fenHistory: fenHistory
          });
        }

        if (gameMode === 'ai' && !game.game_over() && game.turn() === 'b') {
          scheduleAIMove();
        }

        return true;
      }

      /* ========================================================================
         8. STATUS GAME, KARTU PEMAIN & BIDAK TERMAKAN
         ======================================================================== */
      function updatePlayerCardsIdentity() {
        const topChip = document.getElementById('topColorChip');
        const bottomChip = document.getElementById('bottomColorChip');
        const topNameEl = document.getElementById('topPlayerName');
        const bottomNameEl = document.getElementById('bottomPlayerName');

        if (boardFlipped) {
          topChip.className = 'color-chip is-white';
          bottomChip.className = 'color-chip is-black';
          topNameEl.textContent = whiteName;
          bottomNameEl.textContent = blackName;
        } else {
          topChip.className = 'color-chip is-black';
          bottomChip.className = 'color-chip is-white';
          topNameEl.textContent = blackName;
          bottomNameEl.textContent = whiteName;
        }
      }

      function updateGameStatusUI() {
        const turn = game.turn();
        const isWhiteTurn = (turn === 'w');

        const topCard = document.getElementById('topPlayerCard');
        const bottomCard = document.getElementById('bottomPlayerCard');
        const topPill = document.getElementById('topTurnPill');
        const bottomPill = document.getElementById('bottomTurnPill');

        const topColor = boardFlipped ? 'w' : 'b';

        if (turn === topColor) {
          topCard.classList.add('active-turn');
          bottomCard.classList.remove('active-turn');
          topPill.textContent = 'GILIRAN';
          bottomPill.textContent = 'TUNGGU';
        } else {
          bottomCard.classList.add('active-turn');
          topCard.classList.remove('active-turn');
          bottomPill.textContent = 'GILIRAN';
          topPill.textContent = 'TUNGGU';
        }

        renderCapturedPieces();
        updateActionButtonsState();

        const statusBar = document.getElementById('statusBar');
        statusBar.classList.remove('hint-mode');

        const rulePrefix = gameRule === 'dambas'
          ? '[DAMBAS] '
          : (gameRule === 'checkers' ? '[CHECKERS] ' : '');

        if (gameRule === 'dambas') {
          if (game.hasNoPieces()) {
            playSound('win');
            const winnerName = isWhiteTurn ? blackName : whiteName;
            statusBar.textContent = `SEMUA BIDAK HABIS! ${winnerName} MENANG!`;
            showGameOverModal(`SEMUA BIDAK HABIS! ${winnerName} MENANG!`);
            return;
          }
        } else if (gameRule === 'checkers') {
          if (game.hasNoPieces() || game.generateAllLegalMoves().length === 0) {
            playSound('win');
            const winnerName = isWhiteTurn ? blackName : whiteName;
            const reason = game.hasNoPieces() ? 'SEMUA KEPING HABIS!' : 'LAWAN TERKUNCI!';
            statusBar.textContent = `${reason} ${winnerName} MENANG!`;
            showGameOverModal(`${reason} ${winnerName} MENANG!`);
            return;
          }
        } else {
          if (game.in_checkmate()) {
            playSound('win');
            const winnerName = isWhiteTurn ? blackName : whiteName;
            statusBar.textContent = `CHECKMATE! ${winnerName} MENANG!`;
            showGameOverModal(`CHECKMATE! ${winnerName} MENANG!`);
            return;
          }

          if (game.in_stalemate()) {
            statusBar.textContent = 'STALEMATE! PERTANDINGAN SERI!';
            showGameOverModal('STALEMATE! PERTANDINGAN SERI!');
            return;
          }

          if (game.in_draw()) {
            statusBar.textContent = 'DRAW! PERTANDINGAN SERI!';
            showGameOverModal('DRAW! PERTANDINGAN SERI!');
            return;
          }
        }

        const activePlayerName = isWhiteTurn ? whiteName : blackName;
        if (gameRule === 'dambas') {
          if (game.chainSquare) {
            statusBar.textContent = `${rulePrefix}MAKAN BERUNTUN! (${activePlayerName})`;
          } else if (game.isMandatoryCaptureActive()) {
            statusBar.textContent = `${rulePrefix}WAJIB MAKAN! (${activePlayerName})`;
          } else {
            statusBar.textContent = isWhiteTurn
              ? `${rulePrefix}GILIRAN PUTIH (${whiteName})`
              : `${rulePrefix}GILIRAN HITAM (${blackName})`;
          }
        } else if (gameRule === 'checkers') {
          if (game.chainSquare) {
            statusBar.textContent = `${rulePrefix}LANJUT LOMPAT / KLIK KEPING UNTUK SELESAI`;
          } else {
            statusBar.textContent = isWhiteTurn
              ? `${rulePrefix}GILIRAN PUTIH (${whiteName})`
              : `${rulePrefix}GILIRAN HITAM (${blackName})`;
          }
        } else if (game.in_check()) {
          statusBar.textContent = `SKAK! GILIRAN ${activePlayerName}`;
        } else {
          statusBar.textContent = isWhiteTurn
            ? `GILIRAN PUTIH (${whiteName})`
            : `GILIRAN HITAM (${blackName})`;
        }
      }

      function renderCapturedPieces() {
        const capturedByWhite = [];
        const capturedByBlack = [];
        const boardMatrix = game.board();

        if (gameRule === 'checkers') {
          let currentW = 0;
          let currentB = 0;
          for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
              const cell = boardMatrix[r][c];
              if (cell) {
                if (cell.color === 'w') currentW++;
                else currentB++;
              }
            }
          }
          const lostB = Math.max(0, 12 - currentB);
          const lostW = Math.max(0, 12 - currentW);
          for (let i = 0; i < lostB; i++) capturedByWhite.push({ color: 'b', type: 'c' });
          for (let i = 0; i < lostW; i++) capturedByBlack.push({ color: 'w', type: 'c' });
        } else {
          const initialCounts = { p: 8, r: 2, n: 2, b: 2, q: 1, k: 1 };
          const currentW = { p: 0, r: 0, n: 0, b: 0, q: 0, k: 0 };
          const currentB = { p: 0, r: 0, n: 0, b: 0, q: 0, k: 0 };

          for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
              const cell = boardMatrix[r][c];
              if (cell) {
                if (cell.color === 'w') currentW[cell.type]++;
                else currentB[cell.type]++;
              }
            }
          }

          const order = ['q', 'r', 'b', 'n', 'p', 'k'];
          order.forEach(type => {
            const lostB = Math.max(0, initialCounts[type] - currentB[type]);
            for (let i = 0; i < lostB; i++) capturedByWhite.push({ color: 'b', type });

            const lostW = Math.max(0, initialCounts[type] - currentW[type]);
            for (let i = 0; i < lostW; i++) capturedByBlack.push({ color: 'w', type });
          });
        }

        const topStrip = document.getElementById('topCapturedStrip');
        const bottomStrip = document.getElementById('bottomCapturedStrip');

        const topCapturedList = boardFlipped ? capturedByWhite : capturedByBlack;
        const bottomCapturedList = boardFlipped ? capturedByBlack : capturedByWhite;

        topStrip.innerHTML = topCapturedList
          .map(p => `<span class="cap-chip">${getComicPieceSVG(p.color, p.type, false)}</span>`)
          .join('');
        bottomStrip.innerHTML = bottomCapturedList
          .map(p => `<span class="cap-chip">${getComicPieceSVG(p.color, p.type, false)}</span>`)
          .join('');
      }

      function updateActionButtonsState() {
        const btnHintTop = document.getElementById('btnHintTop');
        const btnResignTop = document.getElementById('btnResignTop');
        const btnUndoTop = document.getElementById('btnUndoTop');
        const btnHintBottom = document.getElementById('btnHintBottom');
        const btnResignBottom = document.getElementById('btnResignBottom');
        const btnUndoBottom = document.getElementById('btnUndoBottom');

        const turn = game.turn();
        const isOver = game.game_over();
        const allowResign = (gameRule === 'dambas' || gameRule === 'checkers');

        if (gameMode === 'ai') {
          btnHintTop.style.display = 'none';
          btnResignTop.style.display = 'none';
          btnUndoTop.style.display = 'none';
          btnHintBottom.style.display = 'inline-flex';
          btnResignBottom.style.display = allowResign ? 'inline-flex' : 'none';
          btnUndoBottom.style.display = 'inline-flex';

          btnHintBottom.disabled = isOver || (turn !== 'w');
          btnResignBottom.disabled = isOver;
          btnUndoBottom.disabled = (fenHistory.length < 2) || (turn !== 'w');
        } else if (gameMode === '1v1') {
          btnHintTop.style.display = 'inline-flex';
          btnResignTop.style.display = allowResign ? 'inline-flex' : 'none';
          btnUndoTop.style.display = 'inline-flex';
          btnHintBottom.style.display = 'inline-flex';
          btnResignBottom.style.display = allowResign ? 'inline-flex' : 'none';
          btnUndoBottom.style.display = 'inline-flex';

          btnHintTop.disabled = isOver || (turn !== 'b');
          btnResignTop.disabled = isOver;
          btnUndoTop.disabled = (fenHistory.length === 0);

          btnHintBottom.disabled = isOver || (turn !== 'w');
          btnResignBottom.disabled = isOver;
          btnUndoBottom.disabled = (fenHistory.length === 0);
        } else if (gameMode === 'mabar') {
          btnHintTop.style.display = 'inline-flex';
          btnResignTop.style.display = 'none';
          btnUndoTop.style.display = 'inline-flex';
          btnHintBottom.style.display = 'inline-flex';
          btnResignBottom.style.display = allowResign ? 'inline-flex' : 'none';
          btnUndoBottom.style.display = 'inline-flex';

          btnHintTop.disabled = true;
          btnUndoTop.disabled = true;

          btnHintBottom.disabled = isOver || (turn !== myMabarColor);
          btnResignBottom.disabled = isOver;
          btnUndoBottom.disabled = (fenHistory.length === 0);
        }
      }

      function showGameOverModal(message) {
        const buttons = [];
        if (gameMode !== 'mabar') {
          buttons.push({
            text: 'MAIN LAGI',
            className: 'btn-secondary',
            onClick: () => resetCurrentGame()
          });
        }
        buttons.push({
          text: 'KEMBALI KE MENU',
          className: 'btn-primary',
          onClick: () => exitGameToMenu()
        });

        setTimeout(() => {
          showComicModal('PERTANDINGAN SELESAI', message, buttons);
        }, 250);
      }

      /* ========================================================================
         9. MODE 1 VS 1 & LAWAN KOMPUTER
         ======================================================================== */
      function initArenaSetup({ mode, rule, white, black, flipped, roomCode }) {
        gameMode = mode;
        gameRule = rule || 'classic';
        game = createEngineInstance(gameRule);
        whiteName = white;
        blackName = black;
        boardFlipped = Boolean(flipped);
        selectedSquare = null;
        legalTargets = [];
        lastMoveSquares = null;
        fenHistory = [];
        clearHintVisuals();

        const badge = document.getElementById('badgeRoomCode');
        const btnRoomChat = document.getElementById('btnOpenRoomChat');
        if (roomCode) {
          badge.style.display = 'inline-block';
          badge.textContent = 'ROOM: ' + roomCode;
          if (btnRoomChat) btnRoomChat.style.display = currentUser ? 'inline-flex' : 'none';
        } else if (gameRule === 'dambas') {
          badge.style.display = 'inline-block';
          badge.textContent = 'DAMBAS';
        } else if (gameRule === 'checkers') {
          badge.style.display = 'inline-block';
          badge.textContent = 'CHECKERS';
        } else {
          badge.style.display = 'none';
          if (btnRoomChat) btnRoomChat.style.display = 'none';
        }

        updatePlayerCardsIdentity();
        showScreen('screenGame');
        renderBoard();
        updateGameStatusUI();
      }

      function start1v1Game() {
        const p1 = (document.getElementById('inputP1Name').value || '').trim().toUpperCase() || 'PEMAIN PUTIH';
        const p2 = (document.getElementById('inputP2Name').value || '').trim().toUpperCase() || 'PEMAIN HITAM';
        initArenaSetup({
          mode: '1v1',
          rule: selectedSetupRules['1v1'],
          white: p1,
          black: p2,
          flipped: false,
          roomCode: null
        });
      }

      function startAIGame(level) {
        aiDifficulty = level;
        const pName = (document.getElementById('inputAIName').value || '').trim().toUpperCase() || 'PEMAIN';
        const levelNames = { easy: 'AI MUDAH', medium: 'AI SEDANG', hard: 'AI SULIT' };
        initArenaSetup({
          mode: 'ai',
          rule: selectedSetupRules['ai'],
          white: pName,
          black: levelNames[level] || 'KOMPUTER',
          flipped: false,
          roomCode: null
        });
      }

      function resetCurrentGame() {
        closeSettingsModal();
        if (aiThinkingTimer) clearTimeout(aiThinkingTimer);
        if (gameMode === '1v1') {
          initArenaSetup({ mode: '1v1', rule: gameRule, white: whiteName, black: blackName, flipped: false, roomCode: null });
        } else if (gameMode === 'ai') {
          initArenaSetup({ mode: 'ai', rule: gameRule, white: whiteName, black: blackName, flipped: false, roomCode: null });
        }
      }

      /* ========================================================================
         10. MODE MABAR ONLINE - FIREBASE REALTIME DATABASE 
         ======================================================================== */
      function openSetupMabar() {
        document.getElementById('mabarFormCard').style.display = 'block';
        document.getElementById('mabarWaitingCard').style.display = 'none';
        showScreen('screenSetupMabar');
      }

      function generateRoomCode() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let code = '';
        for (let i = 0; i < 4; i++) {
          code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return code;
      }

      function createMabarRoom() {
        if (isCreatingRoom) return;

        if (!db) {
          showComicModal('KONEKSI ERROR', 'DATABASE FIREBASE BELUM TERHUBUNG. PERIKSA INTERNET KAMU.');
          return;
        }

        const btnCreate = document.getElementById('btnCreateRoom');
        isCreatingRoom = true;
        if (btnCreate) {
          btnCreate.disabled = true;
          btnCreate.textContent = 'MEMBUAT ROOM...';
        }

        const myName = (document.getElementById('inputMabarName').value || '').trim().toUpperCase() || 'PEMAIN PUTIH';
        const code = generateRoomCode();
        const chosenRule = selectedSetupRules['mabar'] || 'classic';

        if (roomRef) {
          try {
            roomRef.onDisconnect().cancel();
            roomRef.off();
          } catch (e) {}
        }

        currentRoomCode = code;
        myMabarColor = 'w';
        isOpponentLeftHandled = false;

        const freshEngine = createEngineInstance(chosenRule);
        const initialFen = freshEngine.fen();
        roomRef = db.ref('rooms/' + code);

        const payload = {
          status: 'waiting',
          rule: chosenRule,
          whiteName: myName,
          blackName: '',
          fen: initialFen,
          turn: 'w',
          lastMove: null,
          fenHistory: null,
          undoRequest: null,
          createdAt: Date.now()
        };

        let settled = false;
        const timeoutId = setTimeout(() => {
          if (settled) return;
          settled = true;
          isCreatingRoom = false;
          if (btnCreate) {
            btnCreate.disabled = false;
            btnCreate.textContent = 'BUAT ROOM (PUTIH)';
          }
          showComicModal(
            'WAKTU HABIS',
            'GAGAL MEMBUAT ROOM KARENA KONEKSI LAMBAT ATAU ATURAN DATABASE FIREBASE DIBLOKIR.'
          );
        }, 10000);

        roomRef.set(payload).then(() => {
          if (settled) return;
          settled = true;
          clearTimeout(timeoutId);
          isCreatingRoom = false;
          if (btnCreate) {
            btnCreate.disabled = false;
            btnCreate.textContent = 'BUAT ROOM (PUTIH)';
          }

          try {
            roomRef.onDisconnect().update({ status: 'left' });
          } catch (e) {}

          document.getElementById('displayRoomCode').textContent = code;
          const ruleLabel = chosenRule === 'dambas'
            ? 'DAMBAS'
            : (chosenRule === 'checkers' ? 'CHECKERS' : 'CATUR');
          document.getElementById('waitingRuleBadge').textContent = 'PERATURAN: ' + ruleLabel;
          document.getElementById('mabarFormCard').style.display = 'none';
          document.getElementById('mabarWaitingCard').style.display = 'block';

          attachRoomListener(myName, 'w');
        }).catch((err) => {
          if (settled) return;
          settled = true;
          clearTimeout(timeoutId);
          isCreatingRoom = false;
          if (btnCreate) {
            btnCreate.disabled = false;
            btnCreate.textContent = 'BUAT ROOM (PUTIH)';
          }
          const reason = (err && err.message) ? err.message.toUpperCase() : 'PERIKSA KONEKSI INTERNET ATAU RULES FIREBASE.';
          showComicModal('GAGAL MEMBUAT ROOM', reason);
        });
      }

      function cancelMabarRoom() {
        if (roomRef) {
          try {
            roomRef.onDisconnect().cancel();
            roomRef.remove();
            roomRef.off();
          } catch (e) {}
          roomRef = null;
        }
        currentRoomCode = null;
        openSetupMabar();
      }

      function joinMabarRoom() {
        if (!db) {
          showComicModal('KONEKSI ERROR', 'DATABASE FIREBASE BELUM TERHUBUNG. PERIKSA INTERNET KAMU.');
          return;
        }

        const myName = (document.getElementById('inputMabarName').value || '').trim().toUpperCase() || 'PEMAIN HITAM';
        const code = (document.getElementById('inputRoomCode').value || '').trim().toUpperCase();

        if (code.length !== 4) {
          showComicModal('KODE TIDAK VALID', 'MASUKKAN 4 KARAKTER KODE ROOM YANG BENAR.');
          return;
        }

        const targetRef = db.ref('rooms/' + code);
        let roomMissing = false;

        targetRef.transaction((curr) => {
          if (!curr) {
            roomMissing = true;
            return;
          }
          if (curr.status !== 'waiting') {
            roomMissing = false;
            return;
          }
          return {
            ...curr,
            blackName: myName,
            status: 'playing'
          };
        }, (error, committed, snapshot) => {
          if (error) {
            showComicModal('GAGAL GABUNG', 'TIDAK DAPAT TERHUBUNG KE SERVER FIREBASE.');
            return;
          }

          if (!committed) {
            if (roomMissing || !snapshot || !snapshot.exists()) {
              showComicModal('ROOM TIDAK DITEMUKAN', `KODE ROOM ${code} TIDAK ADA ATAU SUDAH DITUTUP.`);
            } else {
              showComicModal('ROOM PENUH', 'ROOM INI SUDAH DIMULAI ATAU SUDAH BERAKHIR.');
            }
            return;
          }

          if (roomRef) {
            try {
              roomRef.onDisconnect().cancel();
              roomRef.off();
            } catch (e) {}
          }

          currentRoomCode = code;
          myMabarColor = 'b';
          isOpponentLeftHandled = false;
          roomRef = targetRef;

          try {
            roomRef.onDisconnect().update({ status: 'left' });
          } catch (e) {}

          attachRoomListener(myName, 'b');
        }, false);
      }

      function attachRoomListener(myName, myColor) {
        let hasEnteredGame = false;

        roomRef.on('value', (snapshot) => {
          const data = snapshot.val();
          if (!data) return;

          if (data.status === 'left' && !isOpponentLeftHandled) {
            isOpponentLeftHandled = true;
            const statusBar = document.getElementById('statusBar');
            if (statusBar) statusBar.textContent = 'LAWANMU KELUAR!';
            showComicModal(
              'LAWANMU KELUAR!',
              'LAWAN TELAH MENINGGALKAN PERTANDINGAN.',
              [{
                text: 'KEMBALI KE MENU',
                className: 'btn-primary',
                onClick: () => exitGameToMenu()
              }]
            );
            return;
          }

          if (data.status === 'resigned' && !isOpponentLeftHandled) {
            isOpponentLeftHandled = true;
            playSound('win');
            const resignedColor = data.resignedBy || 'w';
            const loserName = (resignedColor === 'w') ? whiteName : blackName;
            const winnerName = (resignedColor === 'w') ? blackName : whiteName;
            const statusBar = document.getElementById('statusBar');
            if (statusBar) statusBar.textContent = `${loserName} MENYERAH! ${winnerName} MENANG!`;
            showGameOverModal(`${loserName} MENYERAH! ${winnerName} MENANG!`);
            return;
          }

          if (data.status === 'playing' && !hasEnteredGame) {
            hasEnteredGame = true;
            const wName = data.whiteName || (myColor === 'w' ? myName : 'PEMAIN PUTIH');
            const bName = data.blackName || (myColor === 'b' ? myName : 'PEMAIN HITAM');
            const roomRule = data.rule || 'classic';

            initArenaSetup({
              mode: 'mabar',
              rule: roomRule,
              white: wName,
              black: bName,
              flipped: (myColor === 'b'),
              roomCode: currentRoomCode
            });

            if (data.fen) {
              game.load(data.fen);
              fenHistory = Array.isArray(data.fenHistory) ? data.fenHistory : [];
              renderBoard();
              updateGameStatusUI();
            }
          }

          if (hasEnteredGame && data.fen && data.fen !== game.fen()) {
            game.load(data.fen);
            fenHistory = Array.isArray(data.fenHistory) ? data.fenHistory : [];
            lastMoveSquares = data.lastMove || null;
            selectedSquare = null;
            legalTargets = [];
            clearHintVisuals();
            renderBoard();
            updateGameStatusUI();
          }

          if (hasEnteredGame && data.undoRequest) {
            const req = data.undoRequest;
            if (req.status === 'pending' && req.from !== myColor) {
              const requesterName = (req.from === 'w') ? whiteName : blackName;
              document.getElementById('undoRequestDesc').textContent =
                `${requesterName} MEMINTA MENGULANG LANGKAH TERAKHIR. SETUJU?`;
              document.getElementById('modalUndoRequest').classList.add('show');
            } else if (req.status === 'rejected' && req.from === myColor) {
              document.getElementById('modalUndoRequest').classList.remove('show');
              roomRef.update({ undoRequest: null });
              showComicModal('DITOLAK LAWAN', 'LAWAN MENOLAK PERMINTAAN ULANG LANGKAH.');
            } else if (req.status === 'accepted' && req.from === myColor) {
              document.getElementById('modalUndoRequest').classList.remove('show');
              roomRef.update({ undoRequest: null });
            } else if (req.status !== 'pending') {
              document.getElementById('modalUndoRequest').classList.remove('show');
            }
          } else {
            document.getElementById('modalUndoRequest').classList.remove('show');
          }
        });
      }

      /* ========================================================================
         11. AI ENGINE, IDE, MENYERAH & ULANG
         ======================================================================== */
      const PIECE_VALUES = {
        p: 100,
        n: 320,
        b: 330,
        r: 500,
        q: 900,
        k: 20000
      };

      const PST_PAWN = [
        [ 0,  0,  0,  0,  0,  0,  0,  0],
        [50, 50, 50, 50, 50, 50, 50, 50],
        [10, 10, 20, 30, 30, 20, 10, 10],
        [ 5,  5, 10, 25, 25, 10,  5,  5],
        [ 0,  0,  0, 20, 20,  0,  0,  0],
        [ 5, -5,-10,  0,  0,-10, -5,  5],
        [ 5, 10, 10,-20,-20, 10, 10,  5],
        [ 0,  0,  0,  0,  0,  0,  0,  0]
      ];

      const PST_CENTER = [
        [-20,-10,-10,-10,-10,-10,-10,-20],
        [-10,  0,  0,  0,  0,  0,  0,-10],
        [-10,  0,  5, 10, 10,  5,  0,-10],
        [-10,  5,  5, 10, 10,  5,  5,-10],
        [-10,  0, 10, 10, 10, 10,  0,-10],
        [-10, 10, 10, 10, 10, 10, 10,-10],
        [-10,  5,  0,  0,  0,  0,  5,-10],
        [-20,-10,-10,-10,-10,-10,-10,-20]
      ];

      function evaluateBoardWhitePerspective(chessInst) {
        if (gameRule === 'classic') {
          if (chessInst.in_checkmate()) {
            return chessInst.turn() === 'w' ? -99999 : 99999;
          }
          if (chessInst.in_draw() || chessInst.in_stalemate()) {
            return 0;
          }
        } else if (chessInst.game_over()) {
          return chessInst.turn() === 'w' ? -99999 : 99999;
        }

        let score = 0;
        const b = chessInst.board();
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (!p) continue;
            if (gameRule === 'dambas' || gameRule === 'checkers') {
              const advanceBonus = p.color === 'w' ? (7 - r) * 12 : r * 12;
              const centerBonus = (c >= 2 && c <= 5) ? 8 : 0;
              const pieceVal = (p.dam ? 340 : 150) + advanceBonus + centerBonus;
              score += (p.color === 'w') ? pieceVal : -pieceVal;
            } else {
              let val = PIECE_VALUES[p.type] || 0;
              if (p.type === 'p') {
                val += (p.color === 'w') ? PST_PAWN[r][c] : PST_PAWN[7 - r][c];
              } else if (p.type === 'n' || p.type === 'b') {
                val += PST_CENTER[r][c];
              }
              score += (p.color === 'w') ? val : -val;
            }
          }
        }
        return score;
      }

      function minimax(chessInst, depth, alpha, beta, isMaximizingWhite) {
        if (depth === 0 || chessInst.game_over()) {
          return evaluateBoardWhitePerspective(chessInst);
        }

        const moves = chessInst.moves({ verbose: true });
        moves.sort((a, b) => (b.captured ? 1 : 0) - (a.captured ? 1 : 0));

        if (isMaximizingWhite) {
          let maxEval = -Infinity;
          for (const m of moves) {
            const prevState = chessInst.fen();
            chessInst.move(m);
            const nextIsWhite = (chessInst.turn() === 'w');
            const ev = minimax(chessInst, depth - 1, alpha, beta, nextIsWhite);
            chessInst.load(prevState);
            if (ev > maxEval) maxEval = ev;
            if (ev > alpha) alpha = ev;
            if (beta <= alpha) break;
          }
          return maxEval;
        } else {
          let minEval = Infinity;
          for (const m of moves) {
            const prevState = chessInst.fen();
            chessInst.move(m);
            const nextIsWhite = (chessInst.turn() === 'w');
            const ev = minimax(chessInst, depth - 1, alpha, beta, nextIsWhite);
            chessInst.load(prevState);
            if (ev < minEval) minEval = ev;
            if (ev < beta) beta = ev;
            if (beta <= alpha) break;
          }
          return minEval;
        }
      }

      function computeBestMove(chessInst, level) {
        const possibleMoves = chessInst.moves({ verbose: true });
        if (!possibleMoves || possibleMoves.length === 0) return null;

        if (level === 'easy') {
          return possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
        }

        if (level === 'medium') {
          if (Math.random() < 0.70) {
            const captureMoves = possibleMoves.filter(m => m.captured);
            if (captureMoves.length > 0) {
              captureMoves.sort((a, b) => (PIECE_VALUES[b.captured] || 0) - (PIECE_VALUES[a.captured] || 0));
              return captureMoves[0];
            }
          }
          return possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
        }

        possibleMoves.sort((a, b) => (b.captured ? 1 : 0) - (a.captured ? 1 : 0));
        const isWhiteTurn = (chessInst.turn() === 'w');
        let bestMove = possibleMoves[0];
        let bestScore = isWhiteTurn ? -Infinity : Infinity;

        const simEngine = createEngineInstance(gameRule);
        simEngine.load(chessInst.fen());
        const searchDepth = (gameRule === 'classic' && possibleMoves.length <= 36) ? 2 : 1;
        const deadline = Date.now() + 900;

        for (let i = 0; i < possibleMoves.length; i++) {
          const m = possibleMoves[i];
          const snap = simEngine.fen();
          simEngine.move(m);
          const nextIsWhite = (simEngine.turn() === 'w');
          const depthToUse = (Date.now() > deadline) ? 0 : searchDepth;
          const score = minimax(simEngine, depthToUse, -Infinity, Infinity, nextIsWhite);
          simEngine.load(snap);

          const jitter = (Math.random() - 0.5) * 4;
          if (isWhiteTurn) {
            if (score + jitter > bestScore) {
              bestScore = score + jitter;
              bestMove = m;
            }
          } else {
            if (score + jitter < bestScore) {
              bestScore = score + jitter;
              bestMove = m;
            }
          }
        }
        return bestMove;
      }

      function scheduleAIMove() {
        if (aiThinkingTimer) clearTimeout(aiThinkingTimer);
        aiThinkingTimer = setTimeout(() => {
          if (game.game_over() || game.turn() !== 'b') return;
          const aiMove = computeBestMove(game, aiDifficulty);
          if (aiMove) {
            tryExecuteMove(aiMove.from, aiMove.to);
          }
        }, 380);
      }

      function clearHintVisuals() {
        if (hintTimeout) clearTimeout(hintTimeout);
        hintSquares = null;
      }

      function requestHint(slot) {
        if (game.game_over()) return;
        const slotColor = (slot === 'bottom')
          ? (boardFlipped ? 'b' : 'w')
          : (boardFlipped ? 'w' : 'b');
        if (game.turn() !== slotColor) return;

        const best = computeBestMove(game, 'hard');
        if (!best) return;

        clearHintVisuals();
        hintSquares = { from: best.from, to: best.to };
        selectedSquare = best.from;
        legalTargets = game.moves({ square: best.from, verbose: true }).map(m => m.to);
        renderBoard();

        const statusBar = document.getElementById('statusBar');
        statusBar.classList.add('hint-mode');
        statusBar.textContent = `IDE TERBAIK: ${best.from.toUpperCase()} KE ${best.to.toUpperCase()}`;

        hintTimeout = setTimeout(() => {
          hintSquares = null;
          renderBoard();
          updateGameStatusUI();
        }, 3200);
      }

      function requestResign(slot) {
        if ((gameRule !== 'dambas' && gameRule !== 'checkers') || game.game_over()) return;
        const resigningColor = (slot === 'bottom')
          ? (boardFlipped ? 'b' : 'w')
          : (boardFlipped ? 'w' : 'b');

        if (gameMode === 'ai' && resigningColor !== 'w') return;
        if (gameMode === 'mabar' && resigningColor !== myMabarColor) return;

        const loserName = (resigningColor === 'w') ? whiteName : blackName;
        const winnerName = (resigningColor === 'w') ? blackName : whiteName;

        showComicModal(
          'KONFIRMASI MENYERAH',
          `${loserName} YAKIN INGIN MENYERAH? ${winnerName} AKAN DINYATAKAN MENANG.`,
          [
            {
              text: 'YA, MENYERAH',
              className: 'btn-primary',
              onClick: () => {
                if (aiThinkingTimer) clearTimeout(aiThinkingTimer);
                clearHintVisuals();
                playSound('win');
                const statusBar = document.getElementById('statusBar');
                if (statusBar) statusBar.textContent = `${loserName} MENYERAH! ${winnerName} MENANG!`;
                if (gameMode === 'mabar' && roomRef) {
                  isOpponentLeftHandled = true;
                  roomRef.update({
                    status: 'resigned',
                    resignedBy: resigningColor
                  });
                }
                showGameOverModal(`${loserName} MENYERAH! ${winnerName} MENANG!`);
              }
            },
            {
              text: 'BATAL',
              className: 'btn-secondary'
            }
          ]
        );
      }

      function requestUndo() {
        if (fenHistory.length === 0) return;

        if (gameMode === '1v1') {
          const prevFen = fenHistory.pop();
          game.load(prevFen);
          lastMoveSquares = null;
          selectedSquare = null;
          legalTargets = [];
          clearHintVisuals();
          renderBoard();
          updateGameStatusUI();
          return;
        }

        if (gameMode === 'ai') {
          if (game.turn() !== 'w' || fenHistory.length < 2) return;
          fenHistory.pop();
          const playerPrevFen = fenHistory.pop();
          game.load(playerPrevFen);
          lastMoveSquares = null;
          selectedSquare = null;
          legalTargets = [];
          clearHintVisuals();
          renderBoard();
          updateGameStatusUI();
          return;
        }

        if (gameMode === 'mabar' && roomRef) {
          roomRef.update({
            undoRequest: {
              from: myMabarColor,
              status: 'pending'
            }
          });
          showComicModal('MENUNGGU LAWAN', 'PERMINTAAN ULANG LANGKAH TELAH DIKIRIM KE LAWAN.');
        }
      }

      function respondUndoRequest(isAccepted) {
        document.getElementById('modalUndoRequest').classList.remove('show');
        if (!roomRef) return;

        const requesterColor = (myMabarColor === 'w') ? 'b' : 'w';

        if (!isAccepted) {
          roomRef.update({
            undoRequest: {
              from: requesterColor,
              by: myMabarColor,
              status: 'rejected'
            }
          });
          return;
        }

        if (fenHistory.length > 0) {
          const prevFen = fenHistory.pop();
          game.load(prevFen);
          lastMoveSquares = null;
          selectedSquare = null;
          legalTargets = [];
          clearHintVisuals();
          renderBoard();
          updateGameStatusUI();

          roomRef.update({
            fen: game.fen(),
            turn: game.turn(),
            lastMove: null,
            fenHistory: fenHistory.length ? fenHistory : null,
            undoRequest: {
              from: requesterColor,
              by: myMabarColor,
              status: 'accepted'
            }
          });
        } else {
          roomRef.update({ undoRequest: null });
        }
      }

      /* ========================================================================
         12. PEMASANGAN EVENT LISTENER TOMBOL SECARA AMAN & GLOBAL
         ======================================================================== */
      function getInitials(name) {
        const clean = (name || 'P').trim();
        return clean.charAt(0).toUpperCase();
      }

      function renderAvatarInto(el, profile) {
        if (!el) return;
        if (profile && profile.photoURL) {
          el.innerHTML = `<img src="${profile.photoURL}" alt="Avatar" />`;
        } else {
          el.textContent = (profile && profile.avatarPreset) || getInitials(profile && profile.displayName);
        }
      }

      function setAuthError(msg) {
        const box = document.getElementById('authErrorBox');
        if (!box) return;
        if (!msg) {
          box.textContent = '';
          box.classList.remove('show');
        } else {
          box.textContent = msg;
          box.classList.add('show');
        }
      }

      function setProfileError(msg) {
        const box = document.getElementById('profileErrorBox');
        if (!box) return;
        if (!msg) {
          box.textContent = '';
          box.classList.remove('show');
        } else {
          box.textContent = msg;
          box.classList.add('show');
        }
      }

      function syncProfileUI() {
        const nameEl = document.getElementById('menuProfileName');
        const avatarEl = document.getElementById('menuProfileAvatar');
        const btnAuth = document.getElementById('btnAuthAction');
        const btnOpenProf = document.getElementById('btnOpenProfile');
        const btnProfMenu = document.getElementById('btnOpenProfileMenu');
        const btnGlobalChat = document.getElementById('btnOpenGlobalChat');

        if (currentUser) {
          const display = (userProfile.displayName || currentUser.displayName || currentUser.email || 'PEMAIN').toUpperCase();
          if (nameEl) nameEl.textContent = display;
          renderAvatarInto(avatarEl, userProfile);
          if (btnAuth) {
            btnAuth.textContent = 'KELUAR';
            btnAuth.className = 'comic-btn btn-xs btn-ink';
          }
          if (btnOpenProf) btnOpenProf.style.display = 'inline-flex';
          if (btnProfMenu) btnProfMenu.disabled = false;
          if (btnGlobalChat) btnGlobalChat.disabled = false;

          const mabarInput = document.getElementById('inputMabarName');
          if (mabarInput && (!mabarInput.value || mabarInput.value === 'JAGOAN CATUR')) {
            mabarInput.value = display.slice(0, 14);
          }
        } else {
          if (nameEl) nameEl.textContent = 'MODE LOKAL (TAMU)';
          renderAvatarInto(avatarEl, { displayName: 'T', avatarPreset: 'T', photoURL: '' });
          if (btnAuth) {
            btnAuth.textContent = 'LOGIN';
            btnAuth.className = 'comic-btn btn-xs btn-primary';
          }
          if (btnOpenProf) btnOpenProf.style.display = 'none';
          if (btnProfMenu) btnProfMenu.disabled = true;
          if (btnGlobalChat) btnGlobalChat.disabled = true;
        }
      }

      function loadAndSyncUserProfile(user) {
        const fallbackName = ((user.displayName || (user.email ? user.email.split('@')[0] : 'PEMAIN')) || 'PEMAIN')
          .trim()
          .toUpperCase()
          .slice(0, 14);

        userProfile = {
          displayName: fallbackName,
          photoURL: user.photoURL || '',
          avatarPreset: '♛'
        };
        syncProfileUI();

        if (!db) return;
        const profRef = db.ref('users/' + user.uid);
        profRef.once('value').then((snap) => {
          if (snap.exists()) {
            const d = snap.val() || {};
            userProfile = {
              displayName: (d.displayName || fallbackName).toUpperCase().slice(0, 14),
              photoURL: d.photoURL || user.photoURL || '',
              avatarPreset: d.avatarPreset || '♛'
            };
          } else {
            profRef.set({
              displayName: userProfile.displayName,
              photoURL: userProfile.photoURL,
              avatarPreset: userProfile.avatarPreset,
              updatedAt: Date.now()
            }).catch(() => {});
          }
          syncProfileUI();
        }).catch(() => {});
      }

      function switchAuthTab(mode) {
        authMode = mode;
        const tabLogin = document.getElementById('tabAuthLogin');
        const tabReg = document.getElementById('tabAuthRegister');
        const wrapName = document.getElementById('wrapAuthName');
        const btnSubmit = document.getElementById('btnAuthSubmit');
        setAuthError('');

        if (mode === 'register') {
          tabReg.classList.add('active');
          tabLogin.classList.remove('active');
          wrapName.style.display = 'block';
          btnSubmit.textContent = 'BUAT AKUN';
        } else {
          tabLogin.classList.add('active');
          tabReg.classList.remove('active');
          wrapName.style.display = 'none';
          btnSubmit.textContent = 'MASUK';
        }
      }

      function handleGoogleLogin() {
        if (!auth) {
          showComicModal('AUTH BELUM SIAP', 'FIREBASE AUTH TIDAK TERSEDIA DI BROWSER INI.');
          return;
        }
        setAuthError('');
        const provider = new firebase.auth.GoogleAuthProvider();
        auth.signInWithPopup(provider).then(() => {
          showScreen('screenMenu');
        }).catch((err) => {
          if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment')) {
            auth.signInWithRedirect(provider);
          } else {
            setAuthError((err && err.message) ? err.message : 'GAGAL LOGIN GOOGLE.');
          }
        });
      }

      function handleEmailAuthSubmit() {
        if (!auth) {
          showComicModal('AUTH BELUM SIAP', 'FIREBASE AUTH TIDAK TERSEDIA DI BROWSER INI.');
          return;
        }
        const email = (document.getElementById('inputAuthEmail').value || '').trim();
        const pass = document.getElementById('inputAuthPass').value || '';
        const nick = (document.getElementById('inputAuthName').value || '').trim().toUpperCase().slice(0, 14);

        if (!email || pass.length < 6) {
          setAuthError('ISI EMAIL VALID DAN PASSWORD MINIMAL 6 KARAKTER.');
          return;
        }
        setAuthError('');

        const btnSubmit = document.getElementById('btnAuthSubmit');
        btnSubmit.disabled = true;

        const done = () => { btnSubmit.disabled = false; };

        if (authMode === 'register') {
          auth.createUserWithEmailAndPassword(email, pass).then((cred) => {
            if (cred.user && nick) {
              cred.user.updateProfile({ displayName: nick }).catch(() => {});
              if (db) {
                db.ref('users/' + cred.user.uid).set({
                  displayName: nick,
                  photoURL: '',
                  avatarPreset: '♛',
                  updatedAt: Date.now()
                }).catch(() => {});
              }
            }
            done();
            showScreen('screenMenu');
          }).catch((err) => {
            done();
            setAuthError((err && err.message) ? err.message : 'GAGAL MENDAFTAR AKUN.');
          });
        } else {
          auth.signInWithEmailAndPassword(email, pass).then(() => {
            done();
            showScreen('screenMenu');
          }).catch((err) => {
            done();
            setAuthError((err && err.message) ? err.message : 'EMAIL ATAU PASSWORD SALAH.');
          });
        }
      }

      function logoutAccount() {
        if (gameMode === 'mabar') {
          exitGameToMenu();
        }
        if (auth && currentUser) {
          auth.signOut().catch(() => {});
        }
        currentUser = null;
        isLocalGuestSession = false;
        syncProfileUI();
        showScreen('screenAuth');
      }

      function openProfileModal() {
        if (!currentUser) {
          showComicModal('LOGIN DIPERLUKAN', 'SILAKAN LOGIN DULU UNTUK MENGATUR PROFIL & FOTO.');
          return;
        }
        setProfileError('');
        document.getElementById('inputProfileName').value = userProfile.displayName || '';
        document.getElementById('inputProfilePhotoFile').value = '';
        renderAvatarInto(document.getElementById('profilePreviewAvatar'), userProfile);
        document.querySelectorAll('.avatar-preset-btn').forEach(btn => {
          btn.classList.toggle('active', !userProfile.photoURL && btn.dataset.preset === userProfile.avatarPreset);
        });
        document.getElementById('modalProfile').classList.add('show');
      }

      function closeProfileModal() {
        document.getElementById('modalProfile').classList.remove('show');
      }

      function saveProfileChanges() {
        if (!currentUser) return;
        const nextName = (document.getElementById('inputProfileName').value || '').trim().toUpperCase().slice(0, 14) || 'PEMAIN';
        const fileInput = document.getElementById('inputProfilePhotoFile');
        const file = fileInput && fileInput.files && fileInput.files[0];

        const commitSave = (photoDataUrl) => {
          userProfile.displayName = nextName;
          if (photoDataUrl !== undefined) {
            userProfile.photoURL = photoDataUrl;
          }
          syncProfileUI();

          if (currentUser && typeof currentUser.updateProfile === 'function') {
            currentUser.updateProfile({ displayName: nextName }).catch(() => {});
          }
          if (db) {
            db.ref('users/' + currentUser.uid).set({
              displayName: userProfile.displayName,
              photoURL: userProfile.photoURL || '',
              avatarPreset: userProfile.avatarPreset || '♛',
              updatedAt: Date.now()
            }).catch(() => {});
          }
          closeProfileModal();
        };

        if (file) {
          if (file.size > 260000) {
            setProfileError('UKURAN FOTO MAKSIMAL ~250KB.');
            return;
          }
          const reader = new FileReader();
          reader.onload = () => commitSave(String(reader.result || ''));
          reader.onerror = () => setProfileError('GAGAL MEMBACA FILE FOTO.');
          reader.readAsDataURL(file);
        } else {
          commitSave(undefined);
        }
      }

      function renderChatMessages(listEl, items) {
        if (!listEl) return;
        const myUid = currentUser ? currentUser.uid : '';
        listEl.innerHTML = items.map(msg => {
          const isMine = myUid && msg.senderUid === myUid;
          const avatarHtml = msg.senderPhoto
            ? `<img src="${msg.senderPhoto}" alt="" />`
            : (msg.senderPreset || getInitials(msg.senderName));
          const safeName = (msg.senderName || 'PEMAIN').replace(/</g, '&lt;');
          const safeText = (msg.text || '').replace(/</g, '&lt;');
          return `<div class="chat-msg ${isMine ? 'mine' : ''}">
            <div class="chat-msg-head">
              <span class="chat-msg-avatar">${avatarHtml}</span>
              <span>${safeName}</span>
            </div>
            <div>${safeText}</div>
          </div>`;
        }).join('');
        listEl.scrollTop = listEl.scrollHeight;
      }

      function openChatModal(scope) {
        if (!currentUser) {
          showComicModal('LOGIN DIPERLUKAN', 'FITUR CHAT HANYA TERSEDIA UNTUK AKUN YANG SUDAH LOGIN.');
          return;
        }
        if (!db) {
          showComicModal('KONEKSI ERROR', 'DATABASE FIREBASE BELUM TERHUBUNG.');
          return;
        }
        if (scope === 'room' && (!currentRoomCode || gameMode !== 'mabar')) {
          showComicModal('TIDAK DI ROOM', 'CHAT MABAR HANYA AKTIF SAAT BERMAIN MABAR ONLINE.');
          return;
        }

        chatScope = scope;
        const titleEl = document.getElementById('chatModalTitle');
        const listEl = document.getElementById('chatMessagesList');
        if (titleEl) {
          titleEl.textContent = scope === 'room' ? `CHAT ROOM ${currentRoomCode}` : 'CHAT GLOBAL';
        }
        if (listEl) listEl.innerHTML = '';

        if (activeChatRef) {
          try { activeChatRef.off(); } catch (e) {}
          activeChatRef = null;
        }

        const path = scope === 'room' ? `rooms/${currentRoomCode}/chat` : 'global_chat';
        activeChatRef = db.ref(path).limitToLast(40);
        activeChatRef.on('value', (snap) => {
          const items = [];
          snap.forEach(child => {
            const val = child.val();
            if (val) items.push(val);
          });
          renderChatMessages(listEl, items);
          if (scope === 'global') {
            document.getElementById('globalChatDot').style.display = 'none';
          } else {
            document.getElementById('roomChatDot').style.display = 'none';
          }
        });

        document.getElementById('modalChat').classList.add('show');
      }

      function closeChatModal() {
        document.getElementById('modalChat').classList.remove('show');
        if (activeChatRef) {
          try { activeChatRef.off(); } catch (e) {}
          activeChatRef = null;
        }
      }

      function sendChatMessage() {
        if (!currentUser || !db) return;
        const now = Date.now();
        if (now - lastChatSendAt < 1200) return;

        const input = document.getElementById('chatInputText');
        const text = (input.value || '').trim();
        if (!text) return;

        lastChatSendAt = now;
        const path = chatScope === 'room' ? `rooms/${currentRoomCode}/chat` : 'global_chat';
        db.ref(path).push({
          senderUid: currentUser.uid,
          senderName: userProfile.displayName || 'PEMAIN',
          senderPhoto: userProfile.photoURL || '',
          senderPreset: userProfile.avatarPreset || '♛',
          text: text.slice(0, 200),
          createdAt: firebase.database.ServerValue.TIMESTAMP
        }).then(() => {
          input.value = '';
        }).catch(() => {});
      }

      function startGlobalChatNotifier() {
        if (!db || globalChatPreviewRef) return;
        globalChatPreviewRef = db.ref('global_chat').limitToLast(1);
        globalChatPreviewRef.on('child_added', (snap) => {
          if (!currentUser) return;
          const key = snap.key;
          if (!lastGlobalChatKey) {
            lastGlobalChatKey = key;
            return;
          }
          if (key !== lastGlobalChatKey) {
            lastGlobalChatKey = key;
            const modalOpen = document.getElementById('modalChat').classList.contains('show');
            if (!modalOpen || chatScope !== 'global') {
              document.getElementById('globalChatDot').style.display = 'inline-block';
            }
          }
        });
      }

      function bindUIEvents() {
        document.getElementById('btnGoogleLogin').addEventListener('click', handleGoogleLogin);
        document.getElementById('tabAuthLogin').addEventListener('click', () => switchAuthTab('login'));
        document.getElementById('tabAuthRegister').addEventListener('click', () => switchAuthTab('register'));
        document.getElementById('btnAuthSubmit').addEventListener('click', handleEmailAuthSubmit);
        document.getElementById('btnSkipAuth').addEventListener('click', () => {
          isLocalGuestSession = true;
          syncProfileUI();
          showScreen('screenMenu');
        });

        document.getElementById('btnAuthAction').addEventListener('click', () => {
          if (currentUser) logoutAccount();
          else showScreen('screenAuth');
        });
        document.getElementById('btnOpenProfile').addEventListener('click', openProfileModal);
        document.getElementById('btnOpenProfileMenu').addEventListener('click', openProfileModal);
        document.getElementById('btnOpenGlobalChat').addEventListener('click', () => openChatModal('global'));
        document.getElementById('btnOpenRoomChat').addEventListener('click', () => openChatModal('room'));

        document.getElementById('btnCloseProfile').addEventListener('click', closeProfileModal);
        document.getElementById('btnSaveProfile').addEventListener('click', saveProfileChanges);
        document.getElementById('btnLogoutFromProfile').addEventListener('click', () => {
          closeProfileModal();
          logoutAccount();
        });
        document.querySelectorAll('.avatar-preset-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            userProfile.photoURL = '';
            userProfile.avatarPreset = btn.dataset.preset || '♛';
            document.getElementById('inputProfilePhotoFile').value = '';
            document.querySelectorAll('.avatar-preset-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderAvatarInto(document.getElementById('profilePreviewAvatar'), userProfile);
          });
        });

        document.getElementById('btnCloseChat').addEventListener('click', closeChatModal);
        document.getElementById('btnSendChat').addEventListener('click', sendChatMessage);
        document.getElementById('chatSendForm').addEventListener('submit', (e) => {
          e.preventDefault();
          sendChatMessage();
        });

        document.getElementById('btnMenu1v1').addEventListener('click', () => showScreen('screenSetup1v1'));
        document.getElementById('btnMenuMabar').addEventListener('click', () => {
          if (!currentUser) {
            showComicModal('LOGIN DIPERLUKAN', 'UNTUK MABAR ONLINE, KAMU HARUS LOGIN AKUN DULU.', [
              { text: 'KE HALAMAN LOGIN', className: 'btn-primary', onClick: () => showScreen('screenAuth') },
              { text: 'BATAL', className: 'btn-secondary' }
            ]);
            return;
          }
          openSetupMabar();
        });
        document.getElementById('btnMenuAI').addEventListener('click', () => showScreen('screenSetupAI'));

        document.querySelectorAll('.rule-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            selectRuleOption(btn.dataset.group, btn.dataset.rule, btn);
          });
        });

        document.getElementById('btnStart1v1').addEventListener('click', start1v1Game);
        document.getElementById('btnBack1v1').addEventListener('click', () => showScreen('screenMenu'));

        document.getElementById('btnCreateRoom').addEventListener('click', createMabarRoom);
        document.getElementById('btnJoinRoom').addEventListener('click', joinMabarRoom);
        document.getElementById('btnBackMabar').addEventListener('click', () => showScreen('screenMenu'));
        document.getElementById('btnCancelRoom').addEventListener('click', cancelMabarRoom);

        document.getElementById('btnAIEasy').addEventListener('click', () => startAIGame('easy'));
        document.getElementById('btnAIMedium').addEventListener('click', () => startAIGame('medium'));
        document.getElementById('btnAIHard').addEventListener('click', () => startAIGame('hard'));
        document.getElementById('btnBackAI').addEventListener('click', () => showScreen('screenMenu'));

        document.getElementById('btnOpenSettings').addEventListener('click', openSettingsModal);
        document.getElementById('btnExitGame').addEventListener('click', confirmExitGame);

        document.getElementById('btnHintTop').addEventListener('click', () => requestHint('top'));
        document.getElementById('btnResignTop').addEventListener('click', () => requestResign('top'));
        document.getElementById('btnUndoTop').addEventListener('click', () => requestUndo());

        document.getElementById('btnHintBottom').addEventListener('click', () => requestHint('bottom'));
        document.getElementById('btnResignBottom').addEventListener('click', () => requestResign('bottom'));
        document.getElementById('btnUndoBottom').addEventListener('click', () => requestUndo());

        document.querySelectorAll('.theme-option').forEach(btn => {
          btn.addEventListener('click', () => setBoardTheme(btn.dataset.theme, btn));
        });

        document.getElementById('btnToggleSound').addEventListener('click', (e) => {
          soundEnabled = !soundEnabled;
          e.currentTarget.textContent = soundEnabled ? 'SUARA: ON' : 'SUARA: OFF';
          if (soundEnabled) playSound('move');
        });

        document.getElementById('btnFlipBoard').addEventListener('click', flipBoardView);
        document.getElementById('btnModalNewGame').addEventListener('click', resetCurrentGame);
        document.getElementById('btnCloseSettings').addEventListener('click', closeSettingsModal);

        document.getElementById('btnAcceptUndo').addEventListener('click', () => respondUndoRequest(true));
        document.getElementById('btnRejectUndo').addEventListener('click', () => respondUndoRequest(false));

        document.querySelectorAll('.promo-choice-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const promoPiece = btn.dataset.promo || 'q';
            const pending = pendingPromotionMove;
            pendingPromotionMove = null;
            closePromotionModal();
            if (pending) {
              tryExecuteMove(pending.from, pending.to, promoPiece);
            }
          });
        });
      }

      function bootstrapApp() {
        bindUIEvents();
        syncProfileUI();
        startGlobalChatNotifier();

        let initialAuthChecked = false;
        showScreen('screenAuth');

        if (auth) {
          auth.onAuthStateChanged((user) => {
            currentUser = user || null;
            if (currentUser) {
              loadAndSyncUserProfile(currentUser);
              if (!initialAuthChecked) {
                initialAuthChecked = true;
                showScreen('screenAuth');
              } else if (isLocalGuestSession && gameMode === null) {
                showScreen('screenMenu');
              }
            } else {
              syncProfileUI();
              initialAuthChecked = true;
              if (gameMode === null) {
                showScreen('screenAuth');
              }
            }
          });
        }
      }

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootstrapApp);
      } else {
        bootstrapApp();
      }
    })();
