              const wordList = [
            "the", "be", "to", "of", "and", "a", "in", "that", "have", "i", "it", "for", "not", "on", "with", "he", "as", "you", "do", "at",
            "dastur", "kod", "kompyuter", "internet", "tizim", "mantiq", "funksiya", "shart", "o'yin", "ekran", "klaviatura", "sichqoncha",
            "sayt", "sahifa", "baza", "algoritm", "loyiha", "aloqa", "tezlik", "vaqt", "natiqa", "xato", "to'g'ri", "so'z", "harf", "neon",
            "this", "but", "his", "by", "from", "they", "we", "say", "her", "she", "or", "an", "will", "my", "one", "all", "would", "there",
            "their", "what", "so", "up", "out", "if", "about", "who", "get", "which", "go", "me", "when", "make", "can", "like", "time"
        ];

        const wordsWrapper = document.getElementById('words-wrapper');
        const hiddenInput = document.getElementById('hidden-input');
        const caret = document.getElementById('caret');
        const timerEl = document.getElementById('timer');
        const focusError = document.getElementById('focus-error');
        
        const testScreen = document.getElementById('test-screen');
        const resultScreen = document.getElementById('result-screen');
        const resWpm = document.getElementById('res-wpm');
        const resAcc = document.getElementById('res-acc');

        let words = [];
        let currentWordIndex = 0;
        let currentLetterIndex = 0;
        let startTime = null;
        let timerInterval = null;

        const maxTime = 30; 



        let timeLeft = maxTime;
        let isPlaying = false;

     
        let totalTypedLefters = 0;
        let correctLetters = 0;

  
        function initGame() {
            wordsWrapper.innerHTML = '';
           
            words = [];
            for (let i = 0; i < 60; i++) {
                const randWord = wordList[Math.floor(Math.random() * wordList.length)];
                words.push(randWord);
            }

           
            words.forEach((word, wIdx) => {
                const wordSpan = document.createElement('span');
                wordSpan.classList.add('word');
                wordSpan.dataset.index = wIdx;

                for (let i = 0; i < word.length; i++) {
                    const letterSpan = document.createElement('span');
                    letterSpan.classList.add('letter');
                    letterSpan.innerText = word[i];
                    wordSpan.appendChild(letterSpan);
                }

                if (wIdx < words.length - 1) {
                    const spaceSpan = document.createElement('span');
                    spaceSpan.classList.add('letter', 'space');
                    spaceSpan.innerHTML = '&nbsp;';
                    wordSpan.appendChild(spaceSpan);
                }

                wordsWrapper.appendChild(wordSpan);
            });

            currentWordIndex = 0;
            currentLetterIndex = 0;
            timeLeft = maxTime;
            isPlaying = false;
            totalTypedLefters = 0;
            correctLetters = 0;
            timerEl.innerText = timeLeft;
         
            getLetterElement(0, 0).classList.add('current');
        
            setTimeout(updateCaret, 50);
            hiddenInput.value = '';
            hiddenInput.focus();
        }

        function getLetterElement(wIdx, lIdx) {
            const wordEl = wordsWrapper.children[wIdx];
            if (!wordEl) return null;
            return wordEl.children[lIdx];
        }


        function updateCaret() {
            const currentLetter = getLetterElement(currentWordIndex, currentLetterIndex);
            if (currentLetter) {
                const rect = currentLetter.getBoundingClientRect();
                const containerRect = wordsWrapper.getBoundingClientRect();
                
                caret.style.left = `${rect.left - containerRect.left}px`;
                caret.style.top = `${rect.top - containerRect.top + 4}px`;

                if (rect.bottom > containerRect.top + 100) {
                    wordsWrapper.scrollTop += 35;
                }
            }
        }

      
        function startTimer() {
            isPlaying = true;
            timerInterval = setInterval(() => {
                timeLeft--;
                timerEl.innerText = timeLeft;
                if (timeLeft <= 0) {
                    endGame();
                }
            }, 1000);
        }

        function endGame() {
            clearInterval(timerInterval);
            isPlaying = false;
            
            testScreen.style.display = 'none';
            resultScreen.style.display = 'block';


            const minutes = maxTime / 60;
            const wpm = Math.round((totalTypedLefters / 5) / minutes);

            const accuracy = totalTypedLefters > 0 ? Math.round((correctLetters / totalTypedLefters) * 100) : 0;

            resWpm.innerText = wpm;
            resAcc.innerText = `${accuracy}%`;
        }

        function resetGame() {
            testScreen.style.display = 'block';
            resultScreen.style.display = 'none';
            initGame();
        }

    
        hiddenInput.addEventListener('input', (e) => {
            if (timeLeft <= 0) return;
            if (!isPlaying) startTimer();

            const typedChar = e.data;

            if (typedChar === null) return; 

            const currentLetter = getLetterElement(currentWordIndex, currentLetterIndex);
            
            if (currentLetter) {
                totalTypedLefters++;
                currentLetter.classList.remove('current');

   
                let targetChar = currentLetter.innerText;
                if (currentLetter.classList.contains('space')) {
                    targetChar = ' ';
                }

                if (typedChar === targetChar) {
                    currentLetter.classList.add('correct');
                    correctLetters++;
                } else {
                    currentLetter.classList.add('incorrect'); 
                }


                currentLetterIndex++;
         
                const wordEl = wordsWrapper.children[currentWordIndex];
                if (currentLetterIndex >= wordEl.children.length) {
                    currentWordIndex++;
                    currentLetterIndex = 0;
                }

           
                const nextLetter = getLetterElement(currentWordIndex, currentLetterIndex);
                if (nextLetter) {
                    nextLetter.classList.add('current');
                } else {
                    endGame(); 
                }
            }

            hiddenInput.value = ''; 
            updateCaret();
        });

   
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Backspace' && isPlaying) {
                if (currentLetterIndex === 0 && currentWordIndex === 0) return;

                const lastLetter = getLetterElement(currentWordIndex, currentLetterIndex);
                if (lastLetter) lastLetter.classList.remove('current');

                if (currentLetterIndex > 0) {
                    currentLetterIndex--;
                } else {
                    currentWordIndex--;
                    const prevWordEl = wordsWrapper.children[currentWordIndex];
                    currentLetterIndex = prevWordEl.children.length - 1;
                }

                const currentLetter = getLetterElement(currentWordIndex, currentLetterIndex);
                if (currentLetter) {
              
                    if (currentLetter.classList.contains('correct')) correctLetters--;
                    currentLetter.classList.remove('correct', 'incorrect');
                    currentLetter.classList.add('current');
                }
                totalTypedLefters = Math.max(0, totalTypedLefters - 1);
                updateCaret();
            }
        });

        document.body.addEventListener('click', () => {
            hiddenInput.focus();
            focusError.style.display = 'none';
        });

        hiddenInput.addEventListener('blur', () => {
            if (timeLeft > 0 && isPlaying) {
                focusError.style.display = 'flex';
            }
        });

        initGame();