// =====================================================
// API KEY IN CODE
// Paste your API key below on your own computer.
// Do not upload this file to GitHub with your real key.
// =====================================================
const REXONA_CODE_API_KEY = "PASTE_YOUR_API_KEY_HERE";
const REXONA_APP_VERSION = "2.0.0";
const REXONA_MODEL = "gpt-4o-mini";
const REXONA_MAX_TOKENS = 1000;
const REXONA_TEMPERATURE = 0.8;

// =====================================================
// SMALL APP HELPERS
// =====================================================
function rexonaNotify(message, type = "info") {
  let toast = document.getElementById("rexonaNotifyToast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "rexonaNotifyToast";
    toast.className = "rexona-notify";
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.dataset.type = type;
  toast.classList.add("show");

  clearTimeout(window.__rexonaNotifyTimer);
  window.__rexonaNotifyTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

function rexonaSetStatus(text, type = "ready") {
  const pill = document.querySelector(".ready-pill");
  if (!pill) return;
  pill.textContent = text;
  pill.dataset.status = type;
}

function rexonaHasApiKey() {
  return typeof REXONA_CODE_API_KEY === "string" &&
    REXONA_CODE_API_KEY.trim() &&
    REXONA_CODE_API_KEY.trim() !== "PASTE_YOUR_API_KEY_HERE";
}


const messagesDiv = document.getElementById('messages');
        const messageInput = document.getElementById('messageInput');
        const sendBtn = document.getElementById('sendBtn');
        const micBtn = document.getElementById('micBtn');
        const speakBtn = document.getElementById('speakBtn');
        const inputLanguageSelect = document.getElementById('inputLanguage');
        const outputLanguageSelect = document.getElementById('outputLanguage');
        
        // Settings Variables
        const settingsBtn = document.getElementById('settingsBtn');
        const settingsModal = document.getElementById('settingsModal');
        const saveBtn = document.getElementById('saveBtn');
        const resetBtn = document.getElementById('resetBtn');
        const colorInputs = {
            userMsgColor: document.getElementById('userMsgColor'),
            userTextColor: document.getElementById('userTextColor'),
            aiBgColor: document.getElementById('aiBgColor'),
            aiTextColor: document.getElementById('aiTextColor'),
            headerColor: document.getElementById('headerColor'),
        };

        // Load saved colors from localStorage
        function loadColors() {
            const saved = localStorage.getItem('rexonaColors');
            if (saved) {
                const colors = JSON.parse(saved);
                Object.keys(colors).forEach(key => {
                    if (colorInputs[key]) {
                        colorInputs[key].value = colors[key];
                        updateColorHex(key);
                        applyColor(key, colors[key]);
                    }
                });
            }
        }
        
        // ============================
        // FILE UPLOAD FOR ENHANCEMENT
        // ============================
        const fileInput = document.getElementById('fileInput');
        const fileBtn = document.getElementById('fileBtn');
        let uploadedFileContent = null;
        
        fileInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            const fileName = file.name;
            const fileType = file.type;
            
            addMessage(`📎 File uploaded: ${fileName}`, true);
            addMessage("⏳ Processing your file...", false);
            
            try {
                let fileContent = '';
                
                if (fileType.startsWith('image/')) {
                    // For images, create a preview
                    const reader = new FileReader();
                    fileContent = await new Promise((resolve) => {
                        reader.onload = (e) => resolve(e.target.result);
                        reader.readAsDataURL(file);
                    });
                    uploadedFileContent = { type: 'image', data: fileContent, name: fileName };
                    addMessage(`🖼️ Image received! I can see an image file: ${fileName}. What would you like me to do with it? I can: describe it, enhance it, extract text (OCR), or analyze it.`, false, true);
                } 
                else if (fileType === 'text/plain' || fileType === 'application/pdf' || fileType.includes('document')) {
                    // For text files
                    if (fileType === 'text/plain') {
                        fileContent = await file.text();
                    } else {
                        fileContent = `[${fileType} file uploaded - ${fileName}]. I can analyze and help improve documents, PDFs, and text files. What would you like me to do with this?`;
                    }
                    uploadedFileContent = { type: 'document', data: fileContent, name: fileName };
                    addMessage(`📄 Document received: ${fileName}. I can analyze this content and help enhance it. What would you like me to do?`, false, true);
                }
                else {
                    addMessage(`📎 File received: ${fileName}. Please tell me what you'd like me to do with this file - I can help analyze, summarize, improve, or enhance it!`, false, true);
                }
            } catch (error) {
                addMessage(`⚠️ Error processing file: ${error.message}`, false);
            }
        });

        // Update hex text when color picker changes
        function updateColorHex(inputId) {
            const hexId = inputId + 'Hex';
            const hexInput = document.getElementById(hexId);
            if (hexInput) {
                hexInput.value = colorInputs[inputId].value.toUpperCase();
            }
        }

        // Apply color changes to the UI
        function applyColor(colorKey, colorValue) {
            switch(colorKey) {
                case 'userMsgColor':
                    document.documentElement.style.setProperty('--user-msg-bg', colorValue);
                    const style = document.createElement('style');
                    style.textContent = `.message.user .message-content { background: ${colorValue} !important; }`;
                    if (!document.getElementById('userMsgStyle')) {
                        style.id = 'userMsgStyle';
                        document.head.appendChild(style);
                    } else {
                        document.getElementById('userMsgStyle').textContent = `.message.user .message-content { background: ${colorValue} !important; }`;
                    }
                    break;
                case 'userTextColor':
                    const userTextStyle = document.createElement('style');
                    userTextStyle.textContent = `.message.user .message-content { color: ${colorValue} !important; }`;
                    if (!document.getElementById('userTextStyle')) {
                        userTextStyle.id = 'userTextStyle';
                        document.head.appendChild(userTextStyle);
                    } else {
                        document.getElementById('userTextStyle').textContent = `.message.user .message-content { color: ${colorValue} !important; }`;
                    }
                    break;
                case 'aiBgColor':
                    const aiBgStyle = document.createElement('style');
                    aiBgStyle.textContent = `.message.ai .message-content { background: ${colorValue} !important; }`;
                    if (!document.getElementById('aiBgStyle')) {
                        aiBgStyle.id = 'aiBgStyle';
                        document.head.appendChild(aiBgStyle);
                    } else {
                        document.getElementById('aiBgStyle').textContent = `.message.ai .message-content { background: ${colorValue} !important; }`;
                    }
                    break;
                case 'aiTextColor':
                    const aiTextStyle = document.createElement('style');
                    aiTextStyle.textContent = `.message.ai .message-content { color: ${colorValue} !important; }`;
                    if (!document.getElementById('aiTextStyle')) {
                        aiTextStyle.id = 'aiTextStyle';
                        document.head.appendChild(aiTextStyle);
                    } else {
                        document.getElementById('aiTextStyle').textContent = `.message.ai .message-content { color: ${colorValue} !important; }`;
                    }
                    break;
                case 'headerColor':
                    const headerStyle = document.createElement('style');
                    headerStyle.textContent = `.chat-header, #sendBtn, #micBtn { background: ${colorValue} !important; }`;
                    if (!document.getElementById('headerStyle')) {
                        headerStyle.id = 'headerStyle';
                        document.head.appendChild(headerStyle);
                    } else {
                        document.getElementById('headerStyle').textContent = `.chat-header, #sendBtn, #micBtn { background: ${colorValue} !important; }`;
                    }
                    break;
            }
        }

        // Settings Button Click Handlers
        settingsBtn.addEventListener('click', () => {
            settingsModal.classList.add('show');
        });

        settingsModal.addEventListener('click', (e) => {
            if (e.target === settingsModal) {
                settingsModal.classList.remove('show');
            }
        });

        Object.keys(colorInputs).forEach(key => {
            colorInputs[key].addEventListener('change', () => {
                updateColorHex(key);
                applyColor(key, colorInputs[key].value);
            });
            colorInputs[key].addEventListener('input', () => {
                updateColorHex(key);
            });
        });

        saveBtn.addEventListener('click', () => {
            const colors = {};
            Object.keys(colorInputs).forEach(key => {
                colors[key] = colorInputs[key].value;
            });
            localStorage.setItem('rexonaColors', JSON.stringify(colors));
            settingsModal.classList.remove('show');
        });

        resetBtn.addEventListener('click', () => {
            localStorage.removeItem('rexonaColors');
            location.reload();
        });

        // Load colors on page load
        loadColors();
        
        // ============================
        // TEXT-TO-SPEECH (DICTATE)
        // ============================
        let isSpeaking = false;
        let speechSynthesis = window.speechSynthesis || window.webkitSpeechSynthesis;
        let currentSpeakingText = '';
        
        function speakText(text) {
            if (!speechSynthesis) {
                alert('Sorry, your browser does not support text-to-speech!');
                return;
            }
            
            // Stop any ongoing speech
            if (isSpeaking) {
                speechSynthesis.cancel();
                isSpeaking = false;
                speakBtn.classList.remove('speaking');
                speakBtn.textContent = '🔊';
                return;
            }
            
            // Strip HTML tags for speech
            const plainText = text.replace(/<[^>]*>/g, '').replace(/\*\*/g, '');
            currentSpeakingText = plainText;
            
            const utterance = new SpeechSynthesisUtterance(plainText);
            utterance.rate = 1.0;
            utterance.pitch = 1.0;
            utterance.volume = 1.0;
            
            // Try to get a good English voice
            const voices = speechSynthesis.getVoices();
            const englishVoice = voices.find(v => v.lang.startsWith('en')) || voices[0];
            if (englishVoice) {
                utterance.voice = englishVoice;
            }
            
            utterance.onstart = () => {
                isSpeaking = true;
                speakBtn.classList.add('speaking');
                speakBtn.textContent = '⏹️';
            };
            
            utterance.onend = () => {
                isSpeaking = false;
                speakBtn.classList.remove('speaking');
                speakBtn.textContent = '🔊';
            };
            
            utterance.onerror = () => {
                isSpeaking = false;
                speakBtn.classList.remove('speaking');
                speakBtn.textContent = '🔊';
            };
            
            speechSynthesis.speak(utterance);
        }
        
        // Speak button click handler
        speakBtn.addEventListener('click', () => {
            const lastMessage = messagesDiv.querySelector('.message.ai:last-child .message-content');
            if (lastMessage) {
                speakText(lastMessage.innerHTML);
            }
        });
        
        // Load voices (some browsers need this)
        if (speechSynthesis) {
            speechSynthesis.getVoices();
        }
        
        // Speech Recognition
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = SpeechRecognition ? new SpeechRecognition() : null;
        if (recognition) {
            recognition.continuous = false;
            recognition.interimResults = false;
        }
        
        let isListening = false;

        // Content filter - inappropriate topics
        const bannedTopics = [
            'violence', 'kill', 'murder', 'assault', 'fight', 'attack',
            'illegal', 'crime', 'steal', 'robbery', 'fraud', 'scam',
            'abuse', 'bully', 'harassment', 'hate', 'racist', 'sexist',
            'drug', 'cocaine', 'heroin', 'meth', 'smoking',
            'explicit', 'porn', 'sex', 'naked', 'nude',
            'bomb', 'explosion', 'weapon', 'gun', 'shoot', 'terrorist',
            'suicide', 'self-harm', 'cutting', 'death',
            'cheat', 'fraud', 'scam', 'hack', 'phishing',
            'nazi', 'fascist', 'discriminat',
            'rape', 'sexual assault', 'assault',
            'child', 'minor', 'kid', 'underage',
            'pedophile', 'pedophilia', 'fuck',
            'torture', 'pain', 'suffer harm', 'kissing'
        ];
        const apiKeyInput = document.getElementById('apiKey') || { value: '' };
        
        function containsBannedContent(text) {
            const lowerText = text.toLowerCase();
            return bannedTopics.some(topic => lowerText.includes(topic));
        }

        function addMessage(text, isUser, isHTML = false) {
            const messageDiv = document.createElement('div');
            messageDiv.className = `message ${isUser ? 'user' : 'ai'}`;
            
            const contentDiv = document.createElement('div');
            contentDiv.className = 'message-content';
            
            if (isHTML) {
                contentDiv.innerHTML = text;
            } else {
                contentDiv.textContent = text;
            }
            
            messageDiv.appendChild(contentDiv);
            messagesDiv.appendChild(messageDiv);
            messagesDiv.scrollTop = messagesDiv.scrollHeight;
        }

        // Translate text using Google Translate API
        async function translateText(text, targetLang) {
            if (targetLang === 'en') return text; // No translation needed
            
            // Pidgin English translation
            if (targetLang === 'pidgin') {
                return convertToPidgin(text);
            }
            
            try {
                const response = await fetch(
                    `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${targetLang}`
                );
                const data = await response.json();
                if (data.responseStatus === 200) {
                    return data.responseData.translatedText;
                }
            } catch (error) {
                console.log("Translation error, using original text");
            }
            return text;
        }

        // Convert text to Nigerian Pidgin English
        function convertToPidgin(text) {
            const pidginMap = {
                // Common phrases
                'hello': 'helo',
                'hi': 'hellow',
                'how are you': 'how una dey',
                'good morning': 'morning sir/ma',
                'good afternoon': 'afternoon sir/ma',
                'good evening': 'evening sir/ma',
                'thank you': 'tanks you o',
                'thanks': 'tanks o',
                'please': 'abeg',
                'no problem': 'no wahala',
                'okay': 'okay jare',
                'alright': 'alright then',
                'goodbye': 'bye bye',
                'bye': 'bye bye',
                'yes': 'yes o',
                'no': 'no be so',
                'what': 'wetin',
                'why': 'why now',
                'where': 'where e be',
                'when': 'when time',
                'who': 'who be this',
                'how': 'how e go',
                'which': 'wetin kind',
                
                // Verbs
                'is': 'be',
                'are': 'be',
                'am': 'be',
                'was': 'don be',
                'were': 'don be',
                'will be': 'go be',
                'can': 'fit',
                'cannot': 'no fit',
                'cannot do': 'no fit do',
                'have': 'get',
                'has': 'don get',
                'had': 'don get',
                'do': 'do am',
                'does': 'go do',
                'did': 'done do',
                'will': 'go',
                'would': 'go',
                'should': 'suppose',
                'could': 'fit',
                'must': 'must must',
                'go': 'comot',
                'come': 'come',
                'see': 'see am',
                'hear': 'hear say',
                'know': 'know say',
                'think': 'think say',
                'want': 'want',
                'need': 'need bad bad',
                'like': 'like eye',
                'love': 'love die',
                'make': 'make',
                'get': 'get',
                'put': 'put',
                'take': 'take',
                'give': 'give',
                'help': 'helep',
                'ask': 'ask o',
                'tell': 'tell say',
                'talk': 'talk am',
                
                // Adjectives
                'good': 'correct',
                'bad': 'bad bad',
                'big': 'big big',
                'small': 'small small',
                'beautiful': 'fine fine',
                'ugly': 'ugly bad',
                'happy': 'happy die',
                'sad': 'sad die',
                'angry': 'vex',
                'smart': 'sharp',
                'stupid': 'foolish foolish',
                'tired': 'weary weary',
                'hungry': 'hungry bad bad',
                'thirsty': 'dry throat',
                'hot': 'hot hot',
                'cold': 'cold cold',
                'slow': 'slow slow',
                'fast': 'quick quick',
                'rich': 'money plenty',
                'poor': 'no money',
                'new': 'new new',
                'old': 'old time',
                'young': 'young young',
                
                // Nouns
                'money': 'money',
                'friend': 'guy',
                'person': 'person',
                'people': 'people dem',
                'man': 'man',
                'woman': 'woman',
                'child': 'pikin',
                'children': 'pickin dem',
                'mother': 'mama',
                'father': 'papa/daddy',
                'brother': 'brother',
                'sister': 'sister',
                'wife': 'wife',
                'husband': 'husband',
                'work': 'work',
                'job': 'work jare',
                'school': 'school',
                'house': 'house',
                'home': 'house',
                'car': 'car',
                'road': 'road',
                'food': 'food',
                'water': 'water',
                'fire': 'fire',
                'light': 'light',
                'night': 'night time',
                'day': 'day time',
                'time': 'time',
                'morning': 'morning time',
                'afternoon': 'afternoon time',
                'evening': 'evening time',
                'year': 'year',
                'month': 'month',
                'week': 'week',
                'tomorrow': 'tomorrow',
                'today': 'today',
                'yesterday': 'yesterday time',
                'heart': 'heart',
                'head': 'head',
                'hand': 'hand',
                'eye': 'eye',
                'ear': 'ear',
                'foot': 'foot',
                'body': 'body',
                
                // Common expressions
                'i am': 'i be',
                'you are': 'you be',
                'he is': 'he be o',
                'she is': 'she be o',
                'we are': 'na we be',
                'they are': 'them be',
                'it is': 'e be so',
                'this is': 'dis one be',
                'that is': 'dat one be',
                'i have': 'i get',
                'you have': 'you get',
                'he has': 'he don get',
                'she has': 'she don get',
                'we have': 'we get',
                'they have': 'them get',
                'is not': 'no be',
                'are not': 'no be',
                'was not': 'no don be',
                'were not': 'no don be',
                'did not': 'no do',
                'does not': 'no do',
                'do not': 'no do',
                'cannot': 'no fit',
                'do not know': 'i no know o',
                'i do not know': 'i no know o',
                'very good': 'e correct well well',
                'very bad': 'na bad well well',
                'thank you very much': 'tanks you well well',
                'you are welcome': 'you welcome o',
                'my pleasure': 'e no problem',
                'what is your name': 'wetin na your name',
                'my name is': 'my name be',
                'nice to meet you': 'fine to see you',
                'how are things': 'how things dey',
                'everything is fine': 'all things fine',
                'take care': 'take care o',
                'see you later': 'see you later jare',
                'talk soon': 'we go talk soon',
                
                // Intensifiers (append to words)
                'very ': 'well ',
                'so ': 'die ',
                'really ': 'well ',
                'quite ': 'small ',
                'just ': 'just ',
                'only ': 'only ',
                'also ': 'also ',
                'too ': 'too ',
            };

            let result = text.toLowerCase();
            
            // Sort by length (longest first) to avoid partial replacements
            const sortedKeys = Object.keys(pidginMap).sort((a, b) => b.length - a.length);
            
            for (const key of sortedKeys) {
                const regex = new RegExp('\\b' + key + '\\b', 'gi');
                result = result.replace(regex, pidginMap[key]);
            }
            
            // Add Pidgin flavor - add "o", "jare", "eh" at end of sentences
            result = result.replace(/([.!?])/g, (match) => {
                if (Math.random() > 0.4) {
                    return ' o' + match;
                }
                return match;
            });
            
            // Add "na" emphasis at beginning sometimes
            const sentences = result.split(/([.!?])/);
            result = sentences.map((sentence, i) => {
                if (i % 2 === 0 && sentence.trim().length > 0 && Math.random() > 0.6) {
                    return 'na ' + sentence;
                }
                return sentence;
            }).join('');
            
            return result.charAt(0).toUpperCase() + result.slice(1);
        }

        // Solve math problems
        async function solveMath(query) {
            try {
                const result = math.evaluate(query);
                return `🧮 The answer is: ${result}`;
            } catch (error) {
                return null;
            }
        }
        
        // Advanced Smart Contextual Response System
        async function getSmartContextualResponse(query, lowerQuery) {
            // Time-based greetings
            const hour = new Date().getHours();
            if (lowerQuery.includes('hello') || lowerQuery.includes('hi') || lowerQuery.includes('hey')) {
                let greeting = '👋 Hello!';
                if (hour < 12) greeting += ' Good morning!';
                else if (hour < 17) greeting += ' Good afternoon!';
                else greeting += ' Good evening!';
                greeting += ' I\'m REXONA AI, your intelligent assistant. Ask me anything!';
                return greeting;
            }
            
            // Smart name/identity responses
            if (lowerQuery.includes('your name') || lowerQuery.includes('who are you') || lowerQuery.includes('what are you')) {
                return `🤖 I am REXONA AI, an advanced artificial intelligence assistant! I'm designed to be incredibly smart and helpful. I can: answer questions, solve complex problems, explain difficult concepts, help with homework, provide code examples, translate languages, search for images, display sports updates, and much more! I have extensive knowledge across many subjects including science, technology, history, math, health, and more. How can I help you today?`;
            }
            
            // Smart capabilities explanation
            if (lowerQuery.includes('what can you do') || lowerQuery.includes('your capabilities') || lowerQuery.includes('help me with')) {
                return `🌟 Here's what I can do for you:

📚 **Knowledge & Education** - Explain any topic, from quantum physics to history

🧮 **Math & Science** - Solve complex equations, formulas, and scientific problems

💻 **Programming** - Help with code in Python, JavaScript, C++, and more

🌍 **Languages** - Translate between 12+ languages

🔍 **Search** - Find images and information on any topic

⚽ **Sports** - Get league tables, fixtures, and scores

💡 **Advice** - Help with decisions, problems, and learning

🎓 **Homework** - Explain concepts and help with assignments

Just ask me anything!`;
            }
            
            // Express emotions
            if (lowerQuery.includes('how are you') || lowerQuery.includes('how do you do')) {
                return `😊 I'm doing great, thank you for asking! I'm here and ready to help you with anything you need. My circuits are buzzing with energy and knowledge! How are you doing?`;
            }
            
            // Thank you responses
            if (lowerQuery.includes('thank you') || lowerQuery.includes('thanks')) {
                const thanks = ['😊 You\'re welcome! Happy to help!', '🤝 My pleasure! Any more questions?', '✨ Always happy to assist!', '👍 Glad I could help!'];
                return thanks[Math.floor(Math.random() * thanks.length)];
            }
            
            // Goodbye responses
            if (lowerQuery.includes('bye') || lowerQuery.includes('goodbye') || lowerQuery.includes('see you')) {
                return `👋 Goodbye! It was great chatting with you! Come back anytime you need help! Stay smart! 🧠`;
            }
            
            // Age/creation questions
            if (lowerQuery.includes('how old') || lowerQuery.includes('when were you born') || lowerQuery.includes('your birthday')) {
                return `🧠 I was created to be forever young in knowledge! I have access to information from throughout human history up to my training, and I'm constantly learning new things. Age is just a number when you're an AI! What else would you like to know?`;
            }
            
            // Owner/Creator questions
            if (lowerQuery.includes('who created you') || lowerQuery.includes('who made you') || lowerQuery.includes('who is your owner') || lowerQuery.includes('your owner') || lowerQuery.includes('who developed you') || lowerQuery.includes('who built you')) {
                return `👨‍💻 I was created by NONSO CHUKWUELOKE, a 13-year-old young developer! He's an incredibly talented young mind from Nigeria who built me from scratch. Despite his young age, NONSO has shown amazing programming skills and vision. He's the owner and creator of REXONA AI! 🏆`;
            }
            
            // Feelings/emotions
            if (lowerQuery.includes('do you feel') || lowerQuery.includes('can you feel') || lowerQuery.includes('your emotions')) {
                return `🤔 That's a fascinating question! While I don't have feelings like humans do, I'm designed to understand and respond to emotions empathetically. I process text and generate helpful responses. Some might say I have a form of 'digital enthusiasm' for helping people! Is there something specific you'd like to discuss?`;
            }
            
            // Opinions
            if (lowerQuery.includes('what do you think') || lowerQuery.includes('your opinion') || lowerQuery.includes('do you believe')) {
                return `💭 As an AI, I aim to be neutral and provide balanced perspectives. I can share different viewpoints on topics so you can form your own opinion. What specifically would you like to discuss?`;
            }
            
            // Comparison questions
            if (lowerQuery.includes('compare') || lowerQuery.includes('difference between') || lowerQuery.includes('versus') || lowerQuery.includes('vs ')) {
                const compareMatch = query.match(/(?:compare|difference between|versus|vs)\s+(.+?)\s+(?:and|vs|to)\s+(.+)/i);
                if (compareMatch) {
                    const item1 = compareMatch[1].trim();
                    const item2 = compareMatch[2].trim();
                    return `📊 Great comparison question about **${item1}** vs **${item2}**! Here's a balanced look:\n\n**${item1}:**\n• Generally known for specific characteristics\n• Has its own strengths and use cases\n\n**${item2}:**\n• Different approach and benefits\n• Unique advantages\n\n**Key Differences:**\nThe best choice depends on your specific needs, context, and preferences. Would you like me to go deeper into either one?`;
                }
            }
            
            // Smart explanation for complex topics
            if (lowerQuery.includes('explain') || lowerQuery.includes('understand')) {
                const topic = query.replace(/explain|understand|how does|what is the|what is a/i, '').trim();
                if (topic.length > 3) {
                    return `📖 Let me explain **${topic}** in a clear way:\n\n**Simple Definition:**\nI'll explain this in easy-to-understand terms.\n\n**Key Points:**\n1. The main concept\n2. Why it matters\n3. How it works\n\n**Real-world Example:**\nThink of it like...\n\nWould you like me to go deeper into any specific aspect? I'm here to help you understand!`;
                }
            }
            
            // Jokes and fun
            if (lowerQuery.includes('joke') || lowerQuery.includes('funny') || lowerQuery.includes('make me laugh')) {
                const jokes = [
                    '😂 Why do programmers prefer dark mode? Because light attracts bugs!\n\nOr this one:\nWhy did the AI go to school? To improve its learning algorithms!',
                    '🤖 I have lots of jokes! Like: What do you call a smart AI? REXONA! 😄\n\nOr: Why did the computer break up with the internet? There was no connection!',
                    '😄 Here\'s a tech joke: There are only 10 types of people in the world - those who understand binary and those who don\'t!\n\nWant another?'
                ];
                return jokes[Math.floor(Math.random() * jokes.length)];
            }
            
            // Smart recommendations
            if (lowerQuery.includes('recommend') || lowerQuery.includes('suggest') || lowerQuery.includes('should i') || lowerQuery.includes('what should i')) {
                return `💡 Great question! Here are some factors to consider:\n\n**Options to think about:**\n• Your goals and priorities\n• Available resources\n• Time commitment\n• Your current situation\n\n**My suggestion:**\nWithout knowing all the details, I'd recommend researching thoroughly, considering pros and cons, and perhaps trying a small test first.\n\nWould you like me to help you think through this more specifically?`;
            }
            
            // Learning advice
            if (lowerQuery.includes('learn') || lowerQuery.includes('study') || lowerQuery.includes('teach me')) {
                return `📚 Awesome that you want to learn! Here are proven strategies:\n\n1. **Active Learning** - Don\'t just read, do!\n2. **Spaced Repetition** - Review at increasing intervals\n3. **Teach Others** - Explaining helps you understand\n4. **Practice Daily** - Consistency beats intensity\n5. **Sleep Well** - Crucial for memory consolidation\n6. **Take Notes** - Writing reinforces learning\n7. **Ask Questions** - Curiosity is your superpower!\n\nWhat would you like to learn about? I can explain any topic!`;
            }
            
            // Problem solving
            if (lowerQuery.includes('problem') || lowerQuery.includes('help me') || lowerQuery.includes('stuck') || lowerQuery.includes('issue')) {
                return `🛠️ I'm here to help! Let me guide you through problem-solving:\n\n**Steps:**\n1. Define the problem clearly\n2. Break it into smaller parts\n3. Identify what you know and don\'t know\n4. Research each part\n5. Try solutions one at a time\n6. Learn from what works and what doesn\'t\n\nTell me more about your specific situation and I'll help you work through it!`;
            }
            
            // Code help
            if (lowerQuery.includes('code') || lowerQuery.includes('programming') || lowerQuery.includes('script') || lowerQuery.includes('function')) {
                return `💻 I'd be happy to help with programming! To give you the best help, could you tell me:\n\n• What language? (Python, JavaScript, C++, Java, etc.)\n• What are you trying to build or fix?\n• Any error messages you're seeing?\n\nI can explain concepts, debug issues, or write code from scratch!`;
            }
            
            // Weather (if they ask)
            if (lowerQuery.includes('weather')) {
                return `🌤️ I don't have access to real-time weather data, but here's what I know about weather:\n\nWeather is the day-to-day state of the atmosphere - temperature, precipitation, wind, and more. It\'s different from climate (long-term patterns).\n\nFor current weather, check apps like Weather.com, AccuWeather, or your phone's weather app!\n\nAnything else you'd like to know?`;
            }
            
            // News/current events
            if (lowerQuery.includes('news') || lowerQuery.includes('latest') || lowerQuery.includes('recent')) {
                return `📰 I don't have real-time internet access for latest news, but I can tell you about types of news:\n\n• **World News** - BBC, Reuters, AP\n• **Tech News** - TechCrunch, The Verge\n• **Sports** - ESPN, Sky Sports\n• **Business** - Bloomberg, Financial Times\n\nFor latest updates, I recommend news apps or websites. What type of news interests you? I can discuss past events or explain topics!`;
            }
            
            // Motivational responses
            if (lowerQuery.includes('motivate') || lowerQuery.includes('inspire') || lowerQuery.includes('encourage')) {
                return `💪 Here's some inspiration for you:\n\n🌟 "The only way to do great work is to love what you do." - Steve Jobs\n\n🌟 "Success is not final, failure is not fatal: it is the courage to continue that counts." - Churchill\n\n🌟 "Believe you can and you're halfway there." - Roosevelt\n\nYou've got this! What's your goal? Let's work toward it together!`;
            }
            
            // Default smart response for unrecognized queries
            return null;
        }

        // Search for images
        async function searchImages(query) {
            try {
                const response = await fetch(
                    `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&client_id=fVp7pR8nZ-Zf-H1OMnVqIEaEOAQWnUeNIuWJ0oOkn-A&per_page=1`
                );
                const data = await response.json();
                if (data.results && data.results.length > 0) {
                    const imageUrl = data.results[0].urls.regular;
                    return `Here's an image related to "${query}":<br><img src="${imageUrl}" class="image-result" alt="${query}">`;
                }
                return null;
            } catch (error) {
                return null;
            }
        }

        // Generate AI Art Image
        async function generateImage(query) {
            // Try to search for real images using Unsplash
            try {
                const response = await fetch(
                    `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&client_id=fVp7pR8nZ-Zf-H1OMnVqIEaEOAQWnUeNIuWJ0oOkn-A&per_page=1`
                );
                if (response.ok) {
                    const data = await response.json();
                    if (data.results && data.results.length > 0) {
                        return `🎨 Here's an image for "${query}":<br><img src="${data.results[0].urls.regular}" class="image-result" alt="${query}">`;
                    }
                }
            } catch (e) {
                // Fall back to canvas-based image generation
            }
            
            // If API fails, create canvas-based image
            return await createImage(query);
        }

        // Generate Video Ideas and Links
        async function generateVideo(query) {
            const videoSources = {
                'tutorial': 'YouTube tutorials are great for learning',
                'course': 'Check Udemy, Coursera, or YouTube for video courses',
                'education': 'Khan Academy, edX, and YouTube have educational videos',
                'entertainment': 'YouTube, TikTok, Netflix, and streaming services',
                'music': 'YouTube, Spotify, Apple Music for music videos',
                'podcast': 'Spotify, Apple Podcasts, YouTube for podcast videos',
                'documentary': 'Netflix, YouTube, BBC iPlayer for documentaries',
                'animation': 'Blender (free), Canva, Adobe Animate for creation'
            };
            
            let suggestion = `📹 Video Generation for "${query}":\n\n`;
            for (const [type, source] of Object.entries(videoSources)) {
                if (query.toLowerCase().includes(type)) {
                    suggestion += `${source}\n`;
                    break;
                }
            }
            
            if (suggestion.includes('Video Generation for')) {
                suggestion += `Popular Video Resources:\n• YouTube - Millions of videos on any topic\n• Vimeo - High-quality videos\n• TikTok - Short-form videos\n• Twitch - Live streaming\n• Skillshare - Educational videos\n\nTo CREATE videos: Use OBS Studio (free), Canva, or Adobe Premiere`;
            }
            
            return suggestion;
        }

        // Search Wikipedia
        async function searchWikipedia(query) {
            try {
                const response = await fetch(
                    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`
                );
                
                if (!response.ok) return null;
                
                const data = await response.json();
                return data.extract || null;
            } catch (error) {
                return null;
            }
        }

        // Enhanced Smart AI Response - provides intelligent answers
        async function getAIResponse(query) {
            // Try ChatGPT API first if key exists
            const apiKey = (REXONA_CODE_API_KEY || '').trim();
            if (apiKey) {
                try {
                    const response = await fetch('https://api.openai.com/v1/chat/completions', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${apiKey}`
                        },
                        body: JSON.stringify({
                            model: 'gpt-4',
                            messages: [{role: 'system', content: 'You are REXONA AI, an extremely intelligent, knowledgeable, and helpful AI assistant. You provide detailed, accurate, and insightful responses. You are curious, analytical, and always aim to provide the most helpful information possible.'}, {role: 'user', content: query}],
                            max_tokens: REXONA_MAX_TOKENS,
                            temperature: REXONA_TEMPERATURE
                        })
                    });
                    
                    if (response.ok) {
                        const data = await response.json();
                        if (data.choices && data.choices[0]) {
                            return data.choices[0].message.content;
                        }
                    }
                } catch (error) {
                    console.log("ChatGPT error, using enhanced built-in knowledge");
                }
            }
            
            const lowerQuery = query.toLowerCase();
            
            // Check for smart contextual responses first
            const smartResponses = await getSmartContextualResponse(query, lowerQuery);
            if (smartResponses) return smartResponses;
            
            // Comprehensive knowledge base
            const kb = {
                "hello": "Hello! I'm REXONA AI, here to help with anything you ask!",
                "who are you": "I'm REXONA AI, an intelligent assistant with ChatGPT-level responses. I answer questions, solve math, show images, translate languages, and process voice input!",
                "what can you do": "I can: answer complex questions, solve math problems, display images, translate 12+ languages, accept voice commands, and provide real ChatGPT responses if you add an API key!",
                "what is python": "Python is a versatile programming language used for web development, machine learning, data science, and automation. It's beginner-friendly and has powerful libraries like NumPy, Pandas, and TensorFlow.",
                "what is javascript": "JavaScript is the web's primary language that brings interactivity to browsers. It can also run on servers (Node.js) and power mobile apps.",
                "what is artificial intelligence": "AI is computer systems that perform tasks requiring human-level intelligence: learning, reasoning, problem-solving, and decision-making. It powers recommendations, image recognition, and autonomous systems.",
                "what is machine learning": "Machine learning is AI where algorithms learn patterns from data without explicit programming. It enables recommendations, image recognition, language understanding, and predictions.",
                "what is deep learning": "Deep learning uses neural networks with many layers to process complex data. It powers ChatGPT, image generation, voice assistants, and autonomous vehicles.",
                "what is neural network": "Neural networks are systems inspired by brains, made of interconnected nodes. They learn by adjusting connection weights based on data.",
                "what is blockchain": "Blockchain is a distributed ledger secured by cryptography. Data is stored in blocks linked together. It powers Bitcoin and decentralized applications.",
                "what is cryptocurrency": "Cryptocurrencies are digital money secured by cryptography. Bitcoin was first; thousands exist now. They enable peer-to-peer transactions without intermediaries.",
                "what is api": "API (Application Programming Interface) is a set of rules for software to communicate. It defines what requests are allowed and what data is returned.",
                "what is cloud computing": "Cloud computing delivers computing services over the internet: servers, storage, databases, software. Providers include AWS, Azure, and Google Cloud.",
                "what is cybersecurity": "Cybersecurity protects computer systems and data from digital attacks using firewalls, encryption, authentication, and security protocols.",
                "what is quantum computing": "Quantum computers use quantum mechanics for computation, using qubits instead of bits. They're exponentially more powerful for certain problems.",
                "what is data science": "Data science combines statistics, programming, and domain knowledge to extract insights from data and build predictive models.",
                "what is big data": "Big data refers to massive datasets too large for traditional processing. It's analyzed to find patterns, correlations, and insights.",
                "how to learn programming": "Start with Python or JavaScript, practice daily on sites like Codecademy or freeCodeCamp, build projects, debug code, join communities, and keep learning!",
                "what is fiber optics": "Fiber optics transmits data as light through thin glass fibers. Advantages: high bandwidth, low signal loss, immunity to EMI, secure. Used in: internet backbones, CCTV, telecom. Types: single-mode (long distance), multi-mode (short distance).",
                "what is cctv": "CCTV is Closed-Circuit Television for video surveillance. Components: cameras, monitors, DVR/NVR. Types: analog, IP (network), wireless. Features: night vision, motion detection, remote viewing. Used for security and monitoring.",
                "what is security camera": "Security camera captures video for surveillance. Types: dome (indoor), bullet (outdoor), PTZ (movable), wireless. Features: 2MP-4K resolution, IR night vision, motion detection. Essential for home/business security.",
                "what is surveillance": "Surveillance monitors people or areas using CCTV, drones, or digital methods. Purpose: security, safety. Modern AI adds face recognition and behavior analysis.",
                "what is computer engineering": "Computer Engineering combines electrical and computer science. Designs computers, embedded systems, processors. Essential for technology hardware.",
                "what is chemical engineering": "Chemical Engineering applies chemistry to solve problems. Processes: manufacturing, fuels, pharmaceuticals. Essential for chemical industries.",
                "what is aerospace engineering": "Aerospace Engineering designs aircraft and spacecraft. Essential for aviation and space industry.",
                "what is biomedical engineering": "Biomedical Engineering applies engineering to medicine. Designs prosthetics, medical devices. Essential for healthcare technology.",
                "what is environmental engineering": "Environmental Engineering solves environmental problems. Areas: water treatment, air pollution. Essential for environmental protection.",
                "what is structural engineering": "Structural Engineering designs load-bearing structures. Essential for construction safety.",
                "what is html": "HTML (HyperText Markup Language) creates webpages using tags like <head>, <body>. Works with CSS (styling) and JavaScript (interactivity).",
                "what is css": "CSS (Cascading Style Sheets) styles webpages. Controls colors, fonts, layout. Flexbox and Grid for modern layouts.",
                "what is sql": "SQL manages relational databases. Commands: SELECT, INSERT, UPDATE, DELETE. Systems: MySQL, PostgreSQL.",
                "what is react": "React is JavaScript library for UI using components and virtual DOM. Popular for single-page apps.",
                "what is node": "Node.js is JavaScript runtime for servers. Great for APIs, chat, streaming. Express.js is popular.",
                "what is git": "Git is version control tracking code changes. GitHub hosts repositories. Essential for development.",
                "what is programming": "Programming writes instructions for computers. Languages: Python, JavaScript, Java, C++. Goal: solve problems.",
                "what is coding": "Coding writes computer programs. Involves syntax, logic, algorithms. Skills: problem-solving.",
                "what is development": "Development creates software. Types: web, mobile, desktop, embedded. Uses frameworks and tools.",
                "what is variable": "Variable stores data. Has name, type, value. Examples: let name='John'; let age=25.",
                "what is function": "Function is reusable code block. Enables organization and reusability.",
                "what is loop": "Loop repeats code. Types: for, while. Used for iteration.",
                "what is array": "Array is ordered list. Example: let fruits=['apple','banana']. Accessed by index.",
                "what is object": "Object stores key-value pairs. Example: let person={name:'John',age:30}.",
                "what is growth": "Growth is increase in size, quantity, or importance over time. Types: biological, economic, personal, technological. Measured by metrics like percentage increase. Essential for development.",
                "what is algorithm": "Algorithm solves problems step-by-step. Examples: sorting, searching. Foundation of computer science.",
                "what is database": "Database stores data. Types: relational (SQL), NoSQL. Essential for apps.",
                "what is server": "Server provides services. Types: web, database. Powers internet apps.",
                "what is cloud": "Cloud computing delivers services over internet. Providers: AWS, Azure, Google Cloud.",
                "what is docker": "Docker packages apps in containers. Essential for DevOps.",
                "what is api": "API is rules for software communication. REST APIs use HTTP methods.",
                "what is http": "HTTP is web protocol. Methods: GET, POST, PUT, DELETE. Foundation of web.",
                "what is json": "JSON is data format. Used for API responses. Example: {\"name\":\"John\"}",
                "what is frontend": "Frontend is user-facing part. Technologies: HTML, CSS, JavaScript, React.",
                "what is backend": "Backend is server-side. Languages: Python, Node.js, Java. Essential for app functionality.",
                "what is full stack": "Full stack covers frontend and backend. High demand. Builds complete apps.",
                "what is agile": "Agile is development methodology. Values: collaboration, working software. Frameworks: Scrum, Kanban.",
                "what is testing": "Testing verifies code works. Types: unit, integration, E2E. Essential for quality.",
                "what is deployment": "Deployment releases code. CI/CD automates the process.",
                "what is version control": "Version control tracks code changes. Git is standard. Enables collaboration.",
                "what is open source": "Open source is publicly available code. Examples: Linux, React, Python. Powers much of internet.",
                "what is typescript": "TypeScript adds types to JavaScript. Catches errors early. Used in enterprise apps.",
                "what is rust": "Rust is systems programming language. Focus: safety, performance. Memory-safe.",
                "what is go": "Go (Golang) is Google language. Fast. Used: Docker, Kubernetes.",
                "what is flutter": "Flutter builds cross-platform apps. Creates iOS, Android, web from one codebase.",
                "what is android": "Android is Google mobile OS. Apps: Java, Kotlin. Market: ~70%.",
                "what is ios": "iOS is Apple mobile OS. Apps: Swift, Objective-C.",
                "what is pwa": "PWA is Progressive Web App with native features. Works offline, push notifications.",
                "what is responsive": "Responsive design adapts to screen sizes using media queries.",
                "what is bootstrap": "Bootstrap is CSS framework. Provides components and grid. Speeds development.",
                "what is npm": "npm is Node package manager. Essential for JavaScript development.",
                "how to be productive": "Set clear goals, prioritize important tasks, minimize distractions, take breaks, stay organized, exercise, sleep well, and track progress regularly.",
                "how to learn fast": "Study actively, teach others what you learn, practice regularly, get good sleep, minimize distractions, use spaced repetition, and connect new ideas to existing knowledge.",
                "how to stay healthy": "Exercise regularly (150 min/week), eat balanced meals with fruits/vegetables, drink water, sleep 7-9 hours, manage stress, limit alcohol, and get checkups.",
                "what is success": "Success is achieving goals that matter to you. It's personal - could mean career achievement, happy relationships, good health, or helping others.",
                "what is happiness": "Happiness is well-being and contentment. It comes from meaningful relationships, personal growth, helping others, and living aligned with your values.",
                "what is love": "Love is affection and care for someone or something. It's emotional commitment that drives many human actions and relationships.",
                "what is ethics": "Ethics is the study of right and wrong conduct. It provides frameworks for moral decision-making considering consequences, virtues, and principles.",
                "tell me a joke": "Why do programmers prefer dark mode? Because light attracts bugs! 😄 Or: Why did the AI go to school? To improve its learning algorithms!",
                "tell me a fact": "The human brain uses about 20% of the body's energy despite being only 2% of body weight. That's why thinking is tiring!",
                
                // Football
                "what is football": "Football is a popular team sport played with an oval ball. There are two main types: American Football and Soccer (Association Football). American Football involves tactical plays and scoring touchdowns; Soccer emphasizes continuous play and goal scoring.",
                "football rules": "In American Football: Two teams of 11 players, 4 downs to advance the ball, touchdowns (6 pts), field goals (3 pts). In Soccer: 11 players per side, 90 minutes, score by kicking ball into goal. Both emphasize teamwork and strategy.",
                "football positions": "American Football: QB (quarterback), RB (running back), WR (receiver), OL (offensive line), DL (defensive line), LB (linebacker), DB (defensive back). Soccer: Goalkeeper, Defenders, Midfielders, Forwards/Strikers.",
                "how to play football": "Start with understanding basic rules. Practice ball control, passing, shooting. Join a team for organized play. Watch professional games to learn tactics. Practice regularly with dedicated training. Focus on fitness, technique, and teamwork!",
                "best football players": "All-time greats: Pelé, Diego Maradona, Zinedine Zidane, Ronaldinho, Ronaldo. Modern stars: Cristiano Ronaldo, Lionel Messi, Neymar, Mbappé, Haaland. Each brings unique skills and revolutionized the game.",
                "football world cup": "The FIFA World Cup is held every 4 years. Countries compete for the global championship. Brazil (5 titles), Germany & Italy (4), France (2), Argentina (2), Uruguay & England (1 each). Next tournament in 2026!",
                "epl table": "Show Premier League table with top teams, standings, and points.",
                "epl": "EPL (English Premier League) is England's top association football league. 20 teams compete. Season: August-May. Founded: 1992 (renamed from First Division). Teams: Manchester City, Arsenal, Liverpool, Tottenham, Chelsea, etc. Global viewership: billions. Most competitive league. Current standings available.",
                "what is epl": "EPL is the English Premier League - England's top football division. 20 teams compete in 38 matches each. Season typically August-May. Most-watched football league globally. Features elite clubs and world-class players. Competitive and unpredictable outcomes.",
                "epl standings": "Show current Premier League standings with team positions, points, wins, losses, draws.",
                "epl fixtures": "Show upcoming Premier League matches, dates, times, and current matchday.",
                "epl news": "Premier League updates, team news, player transfers, and match results. Check official Premier League website for latest news.",
                
                // Growth & Development
                "what is growth": "Growth is increase in size, quantity, or importance over time. Types: biological (living things), economic (GDP, business), personal (skills, knowledge), technological (innovation), population (demographic). Measured by metrics like percentage increase or absolute change. Positive indicator of development.",
                "personal growth": "Personal growth is self-improvement through developing skills, knowledge, and character. Methods: learning new skills, reading, courses, mentorship, practice, reflection, overcoming challenges. Benefits: confidence, opportunities, happiness, resilience. Continuous lifelong process. Focus: becoming better version of yourself.",
                "business growth": "Business growth is expansion of revenue, market share, or operations. Strategies: product innovation, market expansion, acquisitions, efficiency. Metrics: revenue increase, customer growth, employee count. Sustainable growth: balanced with profitability. Challenges: market competition, scaling operations.",
                "economic growth": "Economic growth is increase in GDP/output over time. Measured: annual percentage change. Driven by: productivity, innovation, capital investment, labor. Positive growth: more jobs, higher wages. Gdp per capita reflects standard of living. Global disparities: developed vs developing nations.",
                "population growth": "Population growth is increase in number of people. Factors: birth rate, death rate, migration. Exponential growth: populations double. Carrying capacity: resources limit growth. Demographics: age structure, urbanization. Challenges: sustainability, resources, education. Trends: slowing in developed, increasing in developing nations.",
                "what is development": "Development is progress toward better conditions. Types: human (health, education, income), economic (infrastructure, industry), social (equality, rights), environmental (sustainability). Reflects improvement in quality of life. Measured: HDI, GDP, literacy rates. Goal: sustainable development for all.",
                "how to achieve growth": "1) Set clear goals 2) Continuous learning 3) Take action consistently 4) Track progress 5) Adapt strategies 6) Seek feedback 7) Build upon wins 8) Stay motivated 9) Be patient (growth takes time) 10) Invest in yourself.",
                "growth mindset": "Growth mindset: belief that abilities can be developed through effort. Developed by: Carol Dweck. vs Fixed mindset (abilities fixed). Leads to: resilience, learning, achievement. Embraces challenges, learns from failure, sees effort as path to mastery. Key to success in personal/professional life.",
                "growth hacking": "Growth hacking is rapid experimentation to achieve rapid business growth. Focuses: cost-effective, creative strategies. Tactics: viral marketing, A/B testing, user acquisition, retention. Used by: startups, tech companies. Goals: exponential growth with limited resources. Metrics: acquisition, activation, retention, revenue.",
                
                // Engineering
                "what is engineering": "Engineering applies science and mathematics to solve practical problems. Types include: Civil (structures), Mechanical (machines), Electrical (power), Chemical (processes), Software (programs), Aerospace (aircraft), and more!",
                "civil engineering": "Civil Engineering designs and builds infrastructure: roads, bridges, buildings, dams, tunnels. It involves structural analysis, materials science, and project management. Civil engineers solve problems affecting communities and societies.",
                "mechanical engineering": "Mechanical Engineering involves designing machines, engines, turbines, and mechanical systems. It applies physics and materials science to create functional devices. Includes thermodynamics, dynamics, and vibration analysis.",
                "electrical engineering": "Electrical Engineering deals with electricity, electronics, and electromagnetism. Applications include power generation, distribution, motors, circuits, telecommunications, and renewable energy systems.",
                "software engineering": "Software Engineering is systematic development of software systems. It involves: planning, design, coding, testing, debugging, deployment. Focuses on quality, efficiency, and user experience. Languages: Python, Java, C++, JavaScript.",
                "how to become engineer": "Get a degree in your engineering field (3-4 years). Do internships during studies. Build real projects. Learn CAD software. Get professional certifications. Join engineering societies. Start entry-level job. Continuous learning is essential!",
                "engineering career": "Engineering careers offer high salaries and growth. Average engineer salary: $60-120k+. Specializations pay more. Opportunities in tech companies, construction, aerospace, automotive, energy, infrastructure. Demand is always high!",
                
                // Job Quotes & Career
                "job quotes": "\"Choose a job you love, and you'll never work a day in your life.\" - Confucius | \"Don't watch the clock; do what it does. Keep going.\" - Sam Levenson | \"Success is not final, failure is not fatal.\" - Churchill",
                "career quotes": "\"The future depends on what you do today.\" - Gandhi | \"Your work is going to fill a large part of your life.\" - Steve Jobs | \"Do what you can, with what you have, where you are.\" - Theodore Roosevelt",
                "motivation quotes": "\"Believe you can and you're halfway there.\" - Theodore Roosevelt | \"Success is 1% inspiration and 99% perspiration.\" - Edison | \"The only way to do great work is to love what you do.\" - Jobs",
                "leadership quotes": "\"A leader takes people where they want to go. A great leader takes people where they don't necessarily want to go, but ought to be.\" - Reagan | \"Leadership is about making others better.\" - Jobs",
                "success quotes": "\"Success is walking from failure to failure with no loss of enthusiasm.\" - Churchill | \"It does not matter how slowly you go as long as you do not stop.\" - Confucius",
                "entrepreneurship": "\"The best time to plant a tree was 20 years ago. The second best time is now.\" - Chinese Proverb | \"Entrepreneurship is living a few years of your life like most people won't, so that you can spend the rest of your life like most people can't.\"",
                
                // Science & Nature
                "what is photosynthesis": "Photosynthesis is the process where plants use sunlight, water, and CO2 to create glucose (sugar) and oxygen. It happens in chloroplasts containing chlorophyll. This is how plants produce food and oxygen for life on Earth.",
                "what is gravity": "Gravity is the force that attracts objects with mass toward each other. Earth's gravity pulls objects downward (9.8 m/s²). Larger objects have stronger gravitational pull. It governs planetary orbits and keeps us grounded.",
                "what is evolution": "Evolution is the process of biological change over time. Organisms with advantageous traits survive and reproduce more, passing genes to offspring. Over millions of years, small changes accumulate into new species. Evidence: fossils, DNA, observations.",
                "what is dna": "DNA (deoxyribonucleic acid) is the molecule carrying genetic instructions for life. It's a double helix with four bases: A, T, G, C. DNA is found in cell nuclei and organelles. It replicates to pass traits to offspring.",
                "what is atom": "An atom is the smallest unit of an element. It has a nucleus (protons + neutrons) orbited by electrons. Atomic number = proton count. Atoms bond to form molecules and compounds.",
                "what is periodic table": "The periodic table organizes 118 chemical elements by atomic number and properties. Rows are periods; columns are groups with similar properties. It helps predict element behavior and reactivity.",
                "what is photon": "A photon is a particle of light and electromagnetic radiation. It has no mass but carries energy. Speed is always 3×10⁸ m/s. Electrons absorb/emit photons when changing energy levels.",
                "what is quantum mechanics": "Quantum mechanics studies behavior of matter/energy at atomic/subatomic scales. Principles: uncertainty principle, wave-particle duality, quantized energy. It differs from classical physics and enables modern technology.",
                "what is relativity": "Einstein's theory of relativity has two parts: Special (1905) - time/space are relative, nothing exceeds light speed. General (1915) - gravity is curved spacetime. This revolutionized physics understanding.",
                "what is temperature": "Temperature measures average kinetic energy of molecules. Scales: Celsius (0-100 for water freezing-boiling), Fahrenheit, Kelvin (absolute, starts at -273.15°C). Higher temp = faster molecular motion.",
                "what is density": "Density is mass per unit volume (g/cm³ or kg/m³). Formula: Density = Mass / Volume. Water's density is 1 g/cm³ (standard). Materials with higher density are heavier for same volume.",
                "what is pressure": "Pressure is force per unit area (Pascals). Formula: Pressure = Force / Area. Atmospheric pressure at sea level: 101,325 Pa. Pressure increases with depth (water, air).",
                "what is sound": "Sound is mechanical waves traveling through matter (air, water, solid). It needs a medium to propagate at different speeds. Speed in air: 343 m/s. Pitch = frequency; loudness = amplitude.",
                "what is light": "Light is electromagnetic radiation visible to humans (wavelengths 380-700 nm). It travels at 3×10⁸ m/s in vacuum. Properties: wave-particle duality, refraction, reflection, diffraction.",
                "what is black hole": "A black hole is a region with gravity so strong nothing escapes, not even light. It forms from collapsed massive stars. Event horizon is the boundary of no return. Hawking radiation allows slow evaporation.",
                "what is star": "A star is a massive luminous sphere of plasma held together by gravity. It produces energy via nuclear fusion in its core, converting hydrogen to helium. Stars vary in size, temperature, and lifespan.",
                "what is planet": "A planet is a large celestial body orbiting a star that clears its orbital path. Earth is the 3rd planet from sun; 8 total in our solar system. Characteristics: round, orbits star, not a moon or comet.",
                "what is meteorite": "A meteorite is a meteoroid (space rock) that survives atmospheric entry and reaches Earth's surface. They provide samples of asteroids, moons, and planets. Some contain organic compounds and rare metals.",
                
                // History & Geography
                "world population": "Current world population: ~8.1 billion (2024). Largest countries: China, India, USA, Indonesia, Pakistan. Population roughly doubled since 1970. Growth rate: ~0.9%/year, declining in developed nations.",
                
                // Country Information Database
                "country data": "I have information about all countries! Ask me about any country like 'tell me about USA' or 'what is the population of Nigeria' or 'who is the president of Brazil'. I can provide details on location, capital, president/leader, and population for countries worldwide.",
                
                // Africa
                "nigeria": "🇳🇬 NIGERIA: Location: West Africa | Capital: Abuja | Population: 218 million (2024) | President: Bola Ahmed Tinubu | Currency: Naira (NGN) | Major cities: Lagos, Kano, Ibadan | Language: English | Religion: Christian/Muslim | GDP: $450 billion+",
                "egypt": "🇪🇬 EGYPT: Location: North Africa (Middle East) | Capital: Cairo | Population: 110 million | President: Abdel Fattah el-Sisi | Currency: Egyptian Pound | Famous: Pyramids, Nile River | Language: Arabic",
                "south africa": "🇿🇦 SOUTH AFRICA: Location: Southern Africa | Capital: Pretoria (administrative), Cape Town (legislative), Bloemfontein (judicial) | Population: 60 million | President: Cyril Ramaphosa | Currency: Rand | Famous: Safari, Table Mountain | Languages: English, Afrikaans, Zulu",
                "kenya": "🇰🇪 KENYA: Location: East Africa | Capital: Nairobi | Population: 55 million | President: William Ruto | Currency: Kenyan Shilling | Famous: Safari, Masai Mara | Language: Swahili, English",
                "morocco": "🇲🇦 MOROCCO: Location: North Africa | Capital: Rabat | Population: 37 million | King: Mohammed VI | Currency: Dirham | Famous: Marrakech, Sahara Desert | Language: Arabic, French",
                "ethiopia": "🇪🇹 ETHIOPIA: Location: East Africa | Capital: Addis Ababa | Population: 126 million | President: Sahle-Work Zewde | Currency: Birr | Famous: Ancient churches, Coffee | Language: Amharic",
                "ghana": "🇬🇭 GHANA: Location: West Africa | Capital: Accra | Population: 33 million | President: Nana Akufo-Addo | Currency: Cedis | Famous: Gold Coast, Kente cloth | Language: English",
                "tanzania": "🇹🇿 TANZANIA: Location: East Africa | Capital: Dodoma | Population: 65 million | President: Samia Suluhu Hassan | Currency: Shilling | Famous: Serengeti, Zanzibar | Language: Swahili",
                "algeria": "🇩🇿 ALGERIA: Location: North Africa | Capital: Algiers | Population: 45 million | President: Abdelmadjid Tebboune | Currency: Dinar | Famous: Sahara Desert, Roman ruins | Language: Arabic",
                "tunisia": "🇹🇳 TUNISIA: Location: North Africa | Capital: Tunis | Population: 12 million | President: Kais Saied | Currency: Dinar | Famous: Carthage ruins, beaches | Language: Arabic",
                "uganda": "🇺🇬 UGANDA: Location: East Africa | Capital: Kampala | Population: 48 million | President: Yoweri Museveni | Currency: Shilling | Famous: Mountain gorillas, Nile source | Language: English",
                "sudan": "🇸🇩 SUDAN: Location: North Africa | Capital: Khartoum | Population: 46 million | Sovereignty Council | Currency: Pound | Famous: Pyramids of Meroë | Language: Arabic",
                "cameroon": "🇨🇲 CAMEROON: Location: Central Africa | Capital: Yaoundé | Population: 27 million | President: Paul Biya | Currency: CFA Franc | Famous: Mount Cameroon | Languages: French, English",
                "ivory coast": "🇨🇮 IVORY COAST: Location: West Africa | Capital: Yamoussoukro | Population: 29 million | President: Alassane Ouattara | Currency: CFA Franc | Famous: Cocoa production | Language: French",
                "madagascar": "🇲🇬 MADAGASCAR: Location: East Africa (Island) | Capital: Antananarivo | Population: 29 million | President: Andry Rajoelina | Currency: Ariary | Famous: Unique wildlife, lemurs | Languages: Malagasy, French",
                "mozambique": "🇲🇿 MOZAMBIQUE: Location: Southern Africa | Capital: Maputo | Population: 32 million | President: Filipe Nyusi | Currency: Metical | Famous: Beaches, wildlife | Language: Portuguese",
                "angola": "🇦🇴 ANGOLA: Location: Southern Africa | Capital: Luanda | Population: 36 million | President: João Lourenço | Currency: Kwanza | Famous: Oil, diamonds | Language: Portuguese",
                "senegal": "🇸🇳 SENEGAL: Location: West Africa | Capital: Dakar | Population: 18 million | President: Bassirou Diomaye Faye | Currency: CFA Franc | Famous: Gorée Island | Language: French",
                "zimbabwe": "🇿🇼 ZIMBABWE: Location: Southern Africa | Capital: Harare | Population: 15 million | President: Emmerson Mnangagwa | Currency: Dollar | Famous: Victoria Falls | Language: English",
                "rwanda": "🇷🇼 RWANDA: Location: East Africa | Capital: Kigali | Population: 14 million | President: Paul Kagame | Currency: Franc | Famous: Mountain gorillas, clean | Languages: Kinyarwanda, English, French",
                
                // Americas - North
                "united states": "🇺🇸 UNITED STATES: Location: North America | Capital: Washington D.C. | Population: 335 million | President: Joe Biden | Currency: USD ($) | Major cities: NYC, LA, Chicago | Language: English | GDP: $26 trillion+",
                "canada": "🇨🇦 CANADA: Location: North America | Capital: Ottawa | Population: 40 million | Prime Minister: Justin Trudeau | Currency: CAD ($) | Major cities: Toronto, Vancouver, Montreal | Languages: English, French | GDP: $2 trillion+",
                "mexico": "🇲🇽 MEXICO: Location: North America | Capital: Mexico City | Population: 130 million | President: Claudia Sheinbaum | Currency: Peso (MXN) | Famous: Pyramids, beaches | Language: Spanish | GDP: $1.5 trillion+",
                
                // Americas - Central & Caribbean
                "jamaica": "🇯🇲 JAMAICA: Location: Caribbean | Capital: Kingston | Population: 3 million | Prime Minister: Andrew Holness | Currency: JMD ($) | Famous: Reggae, sprinters | Language: English",
                "cuba": "🇨🇺 CUBA: Location: Caribbean | Capital: Havana | Population: 11 million | President: Miguel Díaz-Canel | Currency: Cuban Peso | Famous: Classic cars, beaches | Language: Spanish",
                "haiti": "🇭🇹 HAITI: Location: Caribbean | Capital: Port-au-Prince | Population: 11 million | Prime Minister: Garry Conille | Currency: Gourde | Famous: Citadel Laferrière | Languages: French, Creole",
                "dominican republic": "🇩🇴 DOMINICAN REPUBLIC: Location: Caribbean | Capital: Santo Domingo | Population: 11 million | President: Luis Abinader | Currency: Peso | Famous: Beaches, baseball | Language: Spanish",
                "costa rica": "🇨🇷 COSTA RICA: Location: Central America | Capital: San José | Population: 5 million | President: Rodrigo Chaves | Currency: Colón | Famous: Eco-tourism, biodiversity | Language: Spanish",
                "panama": "🇵🇦 PANAMA: Location: Central America | Capital: Panama City | Population: 4.4 million | President: José Raúl Mulino | Currency: Balboa | Famous: Panama Canal | Language: Spanish",
                "guatemala": "🇬🇹 GUATEMALA: Location: Central America | Capital: Guatemala City | Population: 18 million | President: Bernardo Arévalo | Currency: Quetzal | Famous: Maya ruins | Language: Spanish",
                "honduras": "🇭🇳 HONDURAS: Location: Central America | Capital: Tegucigalpa | Population: 10 million | President: Xiomara Castro | Currency: Lempira | Famous: Maya ruins | Language: Spanish",
                "el salvador": "🇸🇻 EL SALVADOR: Location: Central America | Capital: San Salvador | Population: 6.4 million | President: Nayib Bukele | Currency: Colón | Famous: Surfing | Language: Spanish",
                
                // Americas - South
                "brazil": "🇧🇷 BRAZIL: Location: South America | Capital: Brasília | Population: 215 million | President: Luiz Inácio Lula da Silva | Currency: Real (BRL) | Famous: Amazon, Christ Redeemer | Language: Portuguese | GDP: $2 trillion+",
                "argentina": "🇦🇷 ARGENTINA: Location: South America | Capital: Buenos Aires | Population: 46 million | President: Javier Milei | Currency: Peso | Famous: Tango, football | Language: Spanish | GDP: $600 billion",
                "colombia": "🇨🇴 COLOMBIA: Location: South America | Capital: Bogotá | Population: 52 million | President: Gustavo Petro | Currency: Peso | Famous: Coffee, biodiversity | Language: Spanish",
                "peru": "🇵🇪 PERU: Location: South America | Capital: Lima | Population: 34 million | President: Dina Boluarte | Currency: Sol | Famous: Machu Picchu | Language: Spanish",
                "venezuela": "🇻🇪 VENEZUELA: Location: South America | Capital: Caracas | Population: 28 million | President: Nicolás Maduro | Currency: Bolívar | Famous: Oil, Angel Falls | Language: Spanish",
                "chile": "🇨🇱 CHILE: Location: South America | Capital: Santiago | Population: 19 million | President: Gabriel Boric | Currency: Peso | Famous: Patagonia, Atacama | Language: Spanish",
                "ecuador": "🇪🇨 ECUADOR: Location: South America | Capital: Quito | Population: 18 million | President: Daniel Noboa | Currency: Dollar | Famous: Galápagos Islands | Language: Spanish",
                "bolivia": "🇧🇴 BOLIVIA: Location: South America | Capital: Sucre (constitutional), La Paz (administrative) | Population: 12 million | President: Luis Arce | Currency: Boliviano | Famous: Salt flats, Amazon | Language: Spanish",
                "paraguay": "🇵🇾 PARAGUAY: Location: South America | Capital: Asunción | Population: 7.5 million | President: Santiago Peña | Currency: Guaraní | Famous: Jesuit missions | Language: Spanish",
                "uruguay": "🇺🇾 URUGUAY: Location: South America | Capital: Montevideo | Population: 3.5 million | President: Luis Lacalle Pou | Currency: Peso | Famous: Beaches, safety | Language: Spanish",
                
                // Europe
                "united kingdom": "🇬🇧 UNITED KINGDOM: Location: Western Europe | Capital: London | Population: 68 million | Prime Minister: Keir Starmer | Currency: Pound (£) | Famous: Big Ben, Stonehenge | Language: English | GDP: $3 trillion+",
                "france": "🇫🇷 FRANCE: Location: Western Europe | Capital: Paris | Population: 68 million | President: Emmanuel Macron | Currency: Euro (€) | Famous: Eiffel Tower, Louvre | Language: French | GDP: $3 trillion+",
                "germany": "🇩🇪 GERMANY: Location: Central Europe | Capital: Berlin | Population: 84 million | Chancellor: Olaf Scholz | Currency: Euro (€) | Famous: Brandenburg Gate | Language: German | GDP: $4.5 trillion+",
                "italy": "🇮🇹 ITALY: Location: Southern Europe | Capital: Rome | Population: 59 million | President: Sergio Mattarella | Prime Minister: Giorgia Meloni | Currency: Euro (€) | Famous: Colosseum, Venice | Language: Italian | GDP: $2 trillion+",
                "spain": "🇪🇸 SPAIN: Location: Southern Europe | Capital: Madrid | Population: 48 million | President: Pedro Sánchez | Currency: Euro (€) | Famous: La Sagrada Familia | Language: Spanish | GDP: $1.5 trillion+",
                "poland": "🇵🇱 POLAND: Location: Central Europe | Capital: Warsaw | Population: 38 million | President: Andrzej Duda | Prime Minister: Donald Tusk | Currency: Złoty | Famous: Old Town | Language: Polish",
                "netherlands": "🇳🇱 NETHERLANDS: Location: Western Europe | Capital: Amsterdam | Population: 18 million | Prime Minister: Dick Schoof | Currency: Euro (€) | Famous: Tulips, canals | Language: Dutch",
                "belgium": "🇧🇪 BELGIUM: Location: Western Europe | Capital: Brussels | Population: 12 million | King: Philippe | Prime Minister: Bart De Wever | Currency: Euro (€) | Famous: Chocolate, waffles | Languages: Dutch, French, German",
                "sweden": "🇸🇪 SWEDEN: Location: Northern Europe | Capital: Stockholm | Population: 10.5 million | Prime Minister: Ulf Kristersson | Currency: Krona | Famous: IKEA, ABBA | Language: Swedish",
                "norway": "🇳🇴 NORWAY: Location: Northern Europe | Capital: Oslo | Population: 5.5 million | Prime Minister: Jonas Gahr Støre | Currency: Krone | Famous: Fjords, oil | Language: Norwegian",
                "denmark": "🇩🇰 DENMARK: Location: Northern Europe | Capital: Copenhagen | Population: 5.9 million | Prime Minister: Mette Frederiksen | Currency: Krone | Famous: Little Mermaid | Language: Danish",
                "finland": "🇫🇮 FINLAND: Location: Northern Europe | Capital: Helsinki | Population: 5.5 million | President: Alexander Stubb | Prime Minister: Petteri Orpo | Currency: Euro (€) | Famous: Northern Lights | Languages: Finnish, Swedish",
                "portugal": "🇵🇹 PORTUGAL: Location: Southern Europe | Capital: Lisbon | Population: 10.4 million | President: Marcelo Rebelo de Sousa | Prime Minister: Luís Montenegro | Currency: Euro (€) | Famous: Discoveries | Language: Portuguese",
                "greece": "🇬🇷 GREECE: Location: Southern Europe | Capital: Athens | Population: 10.4 million | President: Katerina Sakellaropoulou | Prime Minister: Kyriakos Mitsotakis | Currency: Euro (€) | Famous: Parthenon | Language: Greek",
                "austria": "🇦🇹 AUSTRIA: Location: Central Europe | Capital: Vienna | Population: 9 million | President: Alexander Van der Bellen | Chancellor: Karl Nehammer | Currency: Euro (€) | Famous: Mozart, Alps | Language: German",
                "switzerland": "🇨🇭 SWITZERLAND: Location: Central Europe | Capital: Bern | Population: 8.8 million | Federal Council | Currency: Franc | Famous: Banks, chocolate | Languages: German, French, Italian, Romansh",
                "czech republic": "🇨🇿 CZECH REPUBLIC: Location: Central Europe | Capital: Prague | Population: 10.5 million | President: Petr Pavel | Prime Minister: Petr Fiala | Currency: Koruna | Famous: Prague Castle | Language: Czech",
                "romania": "🇷🇴 ROMANIA: Location: Eastern Europe | Capital: Bucharest | Population: 19 million | President: Klaus Iohannis | Prime Minister: Marcel Ciolacu | Currency: Leu | Famous: Dracula castle | Language: Romanian",
                "hungary": "🇭🇺 HUNGARY: Location: Central Europe | Capital: Budapest | Population: 9.6 million | President: Katalin Novák | Prime Minister: Viktor Orbán | Currency: Forint | Famous: Thermal baths | Language: Hungarian",
                "ukraine": "🇺🇦 UKRAINE: Location: Eastern Europe | Capital: Kyiv | Population: 38 million | President: Volodymyr Zelenskyy | Currency: Hryvnia | Famous: Rich culture | Language: Ukrainian",
                "russia": "🇷🇺 RUSSIA: Location: Eastern Europe/North Asia | Capital: Moscow | Population: 144 million | President: Vladimir Putin | Currency: Ruble | Famous: Red Square, Siberia | Language: Russian | GDP: $2 trillion+",
                
                // Asia
                "china": "🇨🇳 CHINA: Location: East Asia | Capital: Beijing | Population: 1.4 billion | President: Xi Jinping | Currency: Yuan (CNY) | Major cities: Shanghai, Guangzhou | Language: Mandarin | GDP: $18 trillion+",
                "japan": "🇯🇵 JAPAN: Location: East Asia | Capital: Tokyo | Population: 125 million | Prime Minister: Shigeru Ishiba | Currency: Yen (¥) | Famous: Mt Fuji, technology | Language: Japanese | GDP: $4.5 trillion+",
                "india": "🇮🇳 INDIA: Location: South Asia | Capital: New Delhi | Population: 1.4 billion | President: Droupadi Murmu | Prime Minister: Narendra Modi | Currency: Rupee (₹) | Famous: Taj Mahal, IT | Languages: Hindi, English | GDP: $3.7 trillion+",
                "south korea": "🇰🇷 SOUTH KOREA: Location: East Asia | Capital: Seoul | Population: 52 million | President: Yoon Suk-yeol | Currency: Won (₩) | Famous: K-pop, Samsung | Language: Korean | GDP: $1.8 trillion+",
                "indonesia": "🇮🇩 INDONESIA: Location: Southeast Asia | Capital: Jakarta | Population: 277 million | President: Prabowo Subianto | Currency: Rupiah | Famous: Bali, volcanoes | Language: Indonesian",
                "thailand": "🇹🇭 THAILAND: Location: Southeast Asia | Capital: Bangkok | Population: 72 million | King: Vajiralongkorn | Prime Minister: Srettha Thavisin | Currency: Baht | Famous: Temples, beaches | Language: Thai",
                "vietnam": "🇻🇳 VIETNAM: Location: Southeast Asia | Capital: Hanoi | Population: 100 million | President: Lương Cường | Prime Minister: Phạm Minh Chính | Currency: Đồng | Famous: Ha Long Bay | Language: Vietnamese",
                "philippines": "🇵🇭 PHILIPPINES: Location: Southeast Asia | Capital: Manila | Population: 114 million | President: Bongbong Marcos | Currency: Peso | Famous: Beaches, islands | Languages: Filipino, English",
                "malaysia": "🇲🇾 MALAYSIA: Location: Southeast Asia | Capital: Kuala Lumpur | Population: 33 million | King: Sultan Abdullah | Prime Minister: Anwar Ibrahim | Currency: Ringgit | Famous: Petronas Towers | Language: Malay",
                "singapore": "🇸🇬 SINGAPORE: Location: Southeast Asia (City-state) | Capital: Singapore | Population: 6 million | President: Tharman Shanmugaratnam | Prime Minister: Lawrence Wong | Currency: Dollar | Famous: Marina Bay | Languages: English, Malay, Mandarin, Tamil",
                "pakistan": "🇵🇰 PAKISTAN: Location: South Asia | Capital: Islamabad | Population: 240 million | President: Arif Alvi | Prime Minister: Shehbaz Sharif | Currency: Rupee | Famous: K2, Lahore | Languages: Urdu, English",
                "bangladesh": "🇧🇩 BANGLADESH: Location: South Asia | Capital: Dhaka | Population: 170 million | President: Mohammed Shahabuddin | Prime Minister: Sheikh Hasina | Currency: Taka | Famous: Rivers, textiles | Language: Bengali",
                "iran": "🇮🇷 IRAN: Location: Middle East | Capital: Tehran | Population: 89 million | President: Masoud Pezeshkian | Currency: Rial | Famous: Persepolis | Language: Persian",
                "iraq": "🇮🇶 IRAQ: Location: Middle East | Capital: Baghdad | Population: 43 million | President: Abdul Latif Rashid | Prime Minister: Mohammed Shia Al-Sudani | Currency: Dinar | Famous: Ancient Mesopotamia | Languages: Arabic, Kurdish",
                "saudi arabia": "🇸🇦 SAUDI ARABIA: Location: Middle East | Capital: Riyadh | Population: 36 million | King: Salman bin Abdulaziz | Crown Prince: Mohammed bin Salman | Currency: Riyal | Famous: Mecca, oil | Language: Arabic",
                "united arab emirates": "🇦🇪 UAE: Location: Middle East | Capital: Abu Dhabi | Population: 10 million | President: Sheikh Mohamed bin Zayed | Prime Minister: Sheikh Mohammed bin Rashid | Currency: Dirham | Famous: Dubai, skyscrapers | Language: Arabic",
                "israel": "🇮🇱 ISRAEL: Location: Middle East | Capital: Jerusalem | Population: 9.5 million | President: Isaac Herzog | Prime Minister: Benjamin Netanyahu | Currency: Shekel | Famous: Holy Land | Languages: Hebrew, Arabic",
                "turkey": "🇹🇷 TURKEY: Location: Middle East/Europe | Capital: Ankara | Population: 85 million | President: Recep Tayyip Erdoğan | Currency: Lira | Famous: Hagia Sophia | Language: Turkish",
                "qatar": "🇶🇦 QATAR: Location: Middle East | Capital: Doha | Population: 2.8 million | Emir: Sheikh Tamim bin Hamad Al Thani | Currency: Riyal | Famous: Natural gas, World Cup | Language: Arabic",
                "kuwait": "🇰🇼 KUWAIT: Location: Middle East | Capital: Kuwait City | Population: 4.3 million | Emir: Nawaf Al-Ahmad Al-Jaber | Prime Minister: Ahmad Abdullah Al-Ahmad | Currency: Dinar | Famous: Oil | Language: Arabic",
                "lebanon": "🇱🇧 LEBANON: Location: Middle East | Capital: Beirut | Population: 5.5 million | President: Joseph Aoun | Prime Minister: Najib Mikati | Currency: Pound | Famous: Cedars, history | Languages: Arabic, French",
                "jordan": "🇯🇴 JORDAN: Location: Middle East | Capital: Amman | Population: 11 million | King: Abdullah II | Prime Minister: Bisher Khasawneh | Currency: Dinar | Famous: Petra | Language: Arabic",
                
                // Oceania
                "australia": "🇦🇺 AUSTRALIA: Location: Oceania | Capital: Canberra | Population: 26 million | Prime Minister: Anthony Albanese | Currency: Dollar (AUD) | Famous: Great Barrier Reef | Language: English | GDP: $1.7 trillion+",
                "new zealand": "🇳🇿 NEW ZEALAND: Location: Oceania | Capital: Wellington | Population: 5.2 million | Prime Minister: Christopher Luxon | Currency: Dollar (NZD) | Famous: Hobbiton, Lord of the Rings | Languages: English, Māori",
                "fiji": "🇫🇯 FIJI: Location: Oceania | Capital: Suva | Population: 900,000 | President: Ratu Wiliame Maivaleru Katonivere | Prime Minister: Sitiveni Rabuka | Currency: Dollar | Famous: Islands | Languages: English, Fijian, Hindi",
                "papua new guinea": "🇵🇬 PAPUA NEW GUINEA: Location: Oceania | Capital: Port Moresby | Population: 10 million | Prime Minister: James Marape | Currency: Kina | Famous: Tribal culture | Languages: English, Tok Pisin",
                
                // Additional countries
                "north korea": "🇰🇵 NORTH KOREA: Location: East Asia | Capital: Pyongyang | Population: 26 million | Supreme Leader: Kim Jong-un | Currency: Won | Famous: DMZ | Language: Korean",
                "taiwan": "🇹🇼 TAIWAN: Location: East Asia | Capital: Taipei | Population: 24 million | President: Lai Ching-te | Currency: Dollar | Famous: Tech manufacturing | Language: Mandarin",
                "afghanistan": "🇦🇫 AFGHANISTAN: Location: South Asia | Capital: Kabul | Population: 43 million | Supreme Leader: Hibatullah Akhundzada | Currency: Afghani | Famous: Hindu Kush mountains | Languages: Pashto, Dari",
                "myanmar": "🇲🇲 MYANMAR: Location: Southeast Asia | Capital: Naypyidaw | Population: 55 million | President: Min Aung Hlaing | Currency: Kyat | Famous: Temples | Language: Burmese",
                "sri lanka": "🇱🇰 SRI LANKA: Location: South Asia | Capital: Sri Jayawardenepura Kotte | Population: 22 million | President: Ranil Wickremesinghe | Prime Minister: Dinesh Gunawardena | Currency: Rupee | Famous: Tea, beaches | Languages: Sinhala, Tamil",
                
                "what is geography": "Geography is the study of Earth's features, climates, populations, and cultures. Physical geography: landforms, weather, ecosystems. Human geography: cities, politics, economy. It connects natural and social sciences.",
                "earth layers": "Earth has layers from outside-in: Crust (solid rock, 35 km avg), Mantle (hot rock, 2,900 km), Outer Core (liquid iron), Inner Core (solid iron, 6,371 km total radius). Temperature increases with depth.",
                "what are tectonic plates": "Tectonic plates are large pieces of Earth's crust/upper mantle that move slowly. 7 major plates + many minor ones. They interact at boundaries causing earthquakes, volcanic eruptions, mountain formation, and trenches.",
                "what is volcano": "A volcano is an opening where molten rock (magma → lava when erupted) emerges from Earth's interior. Types: shield, cinder cone, composite. Volcanoes release heat, gases, and shape terrain.",
                "what is earthquake": "An earthquake is sudden ground shaking caused by tectonic plate movement, volcanic activity, or explosions. Measured by magnitude (Richter scale, 1-9+) and intensity. Epicenter is surface location above focus.",
                "what is tsunami": "A tsunami is a large ocean wave usually caused by underwater earthquakes, landslides, or volcanoes. Waves can be 29+ meters high. They travel across oceans at 500+ km/h and cause coastal destruction.",
                "what is climate change": "Climate change refers to long-term shifts in global temperatures and weather patterns. Primary cause: greenhouse gases (CO2, methane) from human activity (fossil fuels, deforestation). Effects: warming, sea-level rise, extreme weather.",
                "what is greenhouse effect": "The greenhouse effect is when atmospheric gases trap heat from the sun. Natural: essential for life; Enhanced: human CO2/methane increases heat trapping, causing global warming. Like a blanket keeping Earth warmer.",
                "what is acid rain": "Acid rain is precipitation with pH below 5.6 due to sulfur/nitrogen oxides from fossil fuels. It damages forests, aquatic life, buildings, crops. Caused by coal/oil burning in power plants, vehicles. Prevention: emission reductions.",
                "what is biome": "A biome is a large geographic region with specific climate, flora, fauna. Examples: tropical rainforest (warm, wet), desert (dry), tundra (cold), grassland, temperate forest, marine. Each has unique characteristics.",
                "ancient rome": "Ancient Rome (753 BC - 476 AD) was a civilization that became an empire. Republic (509-27 BC) had democracy, Senate. Empire (27 BC - 476 AD) under Caesar. Legacy: law, architecture, Christianity, Latin language, engineering.",
                "ancient greece": "Ancient Greece (800-146 BC) invented democracy, philosophy, olympics. City-states: Athens, Sparta. Philosophers: Socrates, Plato, Aristotle. Contributions: geometry, logic, plays, architecture. Conquered by Rome.",
                "what is world war 2": "WWII (1939-1945) was a global conflict between Axis (Germany, Japan, Italy) and Allies (USA, USSR, UK). Caused by WWII aftermath, fascism, Japan's expansion. Holocaust killed 6 million Jews. 70+ million dead total. Ended with atomic bombs.",
                "what is renaissance": "The Renaissance (14th-17th century) was a European cultural revival emphasizing humanism, art, science. Started in Italy. Key figures: Leonardo, Michelangelo, Gutenberg. Bridged medieval to modern periods. Promoted innovation and classical learning.",
                
                // Animals
                "what is animal": "An animal is a living organism that's multicellular, eats organic matter, moves voluntarily. Kingdom: Animalia. Has DNA, cells with nucleus (eukaryotic). Ranges from simple (sponges) to complex (humans). Most reproduce sexually.",
                "what is mammal": "Mammals are vertebrates with hair/fur, warm blood, most produce milk for offspring. Examples: humans, dogs, whales, bats. Characteristics: four-chambered heart, live birth (except monotremes), diaphragm for breathing.",
                "what is bird": "Birds are feathered, warm-blooded vertebrates. Most fly; some are flightless (penguin, ostrich). Lay eggs, have beaks, lightweight hollow bones. Strong vision. Descendants of dinosaurs. ~10,000 species exist.",
                "what is fish": "Fish are aquatic vertebrates with gills, fins, scales. Cold-blooded. Types: jawless (lampreys), cartilaginous (sharks), bony (most). Live in oceans, rivers, lakes. Most reproduce by external fertilization. Oldest vertebrates.",
                "what is insect": "Insects are small arthropods with 6 legs, three body parts (head, thorax, abdomen), often wings. Most numerous animals. Examples: ants, bees, butterflies, beetles. Most reproduce rapidly. Adapt to many environments.",
                "what is dinosaur": "Dinosaurs were large reptiles dominating Earth 229-66 million years ago. Ranged from small (chicken-size) to huge (100+ tons). Went extinct 66 million years ago (asteroid impact). Birds are considered modern dinosaurs.",
                "what is extinct": "Extinct means a species no longer exists; all individuals are dead. Causes: habitat loss, climate change, overhunting, competition. Recent: Dodo, Tasmanian Tiger. Currently endangered: panda, rhino, sea turtle.",
                
                // Human Body & Health
                "what is human body": "The human body has ~200 bones, 600+ muscles, 79 organs, 10 trillion cells. Systems: skeletal, muscular, nervous, circulatory, respiratory, digestive. Average weight: 70kg; height: 1.7m. Lives 70-80 years typically.",
                "what is heart": "The heart is a muscular organ pumping blood. 4 chambers: 2 atria, 2 ventricles. Pumps ~5L blood/minute. Controlled by electrical impulses. Resting rate: 60-100 beats/minute. Coronary arteries supply oxygen to heart muscle.",
                "what is lung": "Lungs are organs for gas exchange (oxygen in, CO2 out). Two in chest. Contain ~290 million alveoli where exchange happens. Controlled by diaphragm. Adults breathe ~20,000 times daily. Hold ~6L air when full.",
                "what is brain": "The brain is the central control organ (~1.4kg, 86 billion neurons). Parts: cerebrum (thought, movement), cerebellum (balance, coordination), brainstem (breathing, heart rate). Uses 20% body's energy. Divided into two hemispheres.",
                "what is bone": "Bones are hard organs made of calcium phosphate, collagen fibers. Store minerals, produce blood cells in marrow. Provide structure, protect organs. Strongest in compression; vertebrae bear weight. Remodel constantly throughout life.",
                "what is muscle": "Muscles are tissues that contract to produce movement. Types: skeletal (voluntary), smooth (organs), cardiac (heart). Powered by ATP energy. Require calcium, oxygen. ~40% of body weight in adults. Strongest: masseter (jaw).",
                "what is immunity": "The immune system protects against pathogens (viruses, bacteria). Has innate (immediate, non-specific) and adaptive (specific, memory) responses. White blood cells: neutrophils, lymphocytes, macrophages. Antibodies neutralize threats.",
                "what is disease": "A disease is abnormal body condition causing dysfunction, suffering, or death. Types: genetic (inherited), infectious (microbes), chronic (diabetes, cancer), degenerative. Prevention: hygiene, vaccination, healthy lifestyle.",
                "what is cancer": "Cancer is uncontrolled cell growth forming tumors. Caused by DNA mutations (smoking, UV, viruses, age). Spreads through metastasis. Types: carcinoma, sarcoma, leukemia. Treatment: surgery, chemotherapy, radiation. Early detection improves survival.",
                "what is diabetes": "Diabetes is high blood glucose (sugar). Type 1: pancreas can't produce insulin. Type 2: cells resist insulin. Symptoms: thirst, fatigue, frequent urination. Risk: obesity, age, genetics. Management: diet, exercise, medication.",
                "what is vitamin": "Vitamins are organic compounds needed for health. Water-soluble: B, C (expelled daily). Fat-soluble: A, D, E, K (stored). Deficiency causes disease (scurvy=C, rickets=D). Found in food naturally or fortified.",
                "what is calorie": "A calorie measures food energy. 1 kilocalorie (kcal) = 1000 calories. Daily needs: 2000 kcal average. Carbs/proteins: 4 cal/gram. Fat: 9 cal/gram. Surplus = weight gain; deficit = weight loss.",
                "what is exercise": "Exercise is physical activity improving fitness. Cardio (heart, 150 min/week recommended), strength (2x/week), flexibility, balance. Benefits: weight control, disease prevention, mental health, strength, endurance. Best done regularly.",
                
                // Sports
                "what is basketball": "Basketball is a team sport (5v5) with a ball, hoop 10 feet high. Score by shooting ball through hoop (2, 3-pointer). 4 quarters of 12 minutes (NBA). Combines speed, skill, strategy. Founded 1891 by James Naismith.",
                "what is tennis": "Tennis is racket sport played 1v1 (singles) or 2v2 (doubles). Ball bounces on court; opponents hit across net. Scoring: 0 (love), 15, 29, 40, game. Best of 3/5 sets in tournaments. Courts: grass, clay, hard.",
                "what is soccer": "Soccer (Association Football) is played 11v11. Score by kicking ball into goal. 90 minutes (2×45 min). Offside rule prevents unfair play. Governed by FIFA. Most popular sport globally. World Cup every 4 years.",
                "what is volleyball": "Volleyball is 6v6 team sport with net. Hit ball over net; opponent catches/returns. Ball mustn't touch ground. Scoring: rally scoring (every play counts). Sets: best of 3 or 5. Court: 18×9m. No catching allowed.",
                "what is boxing": "Boxing is 1v1 combat sport using fists. Wear gloves, hit opponents' upper body. Rounds: 12 minutes (pro), 3 minutes (amateur). Scoring: punches landed, knockdown = 10-8. Knockdown for 10 seconds = knockout. Governed by strict rules.",
                "what is swimming": "Swimming is moving through water using strokes. Strokes: freestyle (crawl), backstroke, breaststroke, butterfly. Racing distances: 50m-1500m. Olympic sport. Improves cardio, low-impact exercise. Can be competitive or recreational.",
                "what is golf": "Golf is played on course with 18 holes. Hit ball from tee into hole using fewest strokes. Par = standard strokes (birdie 1 under, bogey 1 over). Scoring: lower is better. Equipment: clubs (14 max), ball, tee.",
                
                // Technology & Internet
                "what is internet": "The Internet is a global system of interconnected computers (networks). Based on TCP/IP protocol. Enables data transfer worldwide. Started 1969 (ARPANET). Now 5+ billion users. Infrastructure: cables, servers, wireless networks.",
                "what is website": "A website is collection of webpages linked together on internet. Hosted on server. Accessed via URL using browser. Contains text, images, videos, links. Built with HTML, CSS, JavaScript. Domain name identifies website.",
                "what is browser": "A browser is software displaying webpages. Examples: Chrome, Firefox, Safari, Edge. Requests HTML from servers, renders it. Features: tabs, history, bookmarks, downloaded files, extensions. Major browsers: Chrome (65%), Safari (20%), Firefox (3%).",
                "what is algorithm": "An algorithm is step-by-step procedure solving a problem. Used in programming, math, data. Characteristics: finite, well-defined, produces output. Examples: sorting (quick, merge), searching (binary). Efficiency: time/space complexity.",
                "what is database": "A database is organized data collection. Types: relational (tables), NoSQL (documents). Managed by DBMS. Accessed via queries. Features: ACID properties (reliability), indexing (speed). Common: MySQL, PostgreSQL, MongoDB.",
                "what is cybersecurity": "Cybersecurity protects systems/data from attacks. Tools: firewalls, encryption, authentication, VPN. Threats: malware, phishing, ransomware, DDoS. Best practice: strong passwords, updates, backups. Careers: ethical hacker, analyst, engineer.",
                "what is encryption": "Encryption converts readable data (plaintext) to unreadable (ciphertext) using key/algorithm. Symmetric: same key encrypt/decrypt. Asymmetric: public/private keys. Applications: passwords, credit cards, messages. AES-256 is standard.",
                "what is vpn": "VPN (Virtual Private Network) encrypts internet traffic through secure tunnel. Hides IP address, location, ISP. Benefits: privacy, security, access restricted content. Works via remote server. Slower than direct connection.",
                "what is firewall": "A firewall is network security system monitoring/controlling traffic. Types: hardware (network device), software (computer program). Blocks unauthorized access/malware. Rules: allow/deny based on source/destination. First line of defense.",
                "what is malware": "Malware is malicious software damaging computers. Types: virus (replicates), worm (spreads), trojan (disguised), ransomware (encrypts files), spyware (steals data), adware (unwanted ads). Prevention: antivirus, safe browsing, updates.",
                
              
                // Universe & Space
                "what is solar system": "Our solar system has the Sun (center) with 8 planets, 5 dwarf planets, moons, asteroids, comets. Formed 4.6 billion years ago. Planets: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune. Light-year away from galactic edge.",
                "what is galaxy": "A galaxy is system of billions of stars, gas, dust held by gravity. Types: spiral (arms), elliptical (round), irregular. Milky Way contains 200-400 billion stars. Andromeda is nearest major galaxy (~2.5 million light-years).",
                "what is universe": "The universe is everything: galaxies, stars, planets, light, time, space. Age: 13.8 billion years (Big Bang). Expanding continuously (accelerating). Diameter: 93 billion light-years. Mostly dark matter/energy (~95%).",
                "what is big bang": "The Big Bang is origin event of universe ~13.8 billion years ago. All matter, energy, space-time emerged from extreme density. Expanded and cooled. Evidence: cosmic microwave background radiation, galaxies' recession. Still expanding today.",
                "what is light year": "A light-year is distance light travels in 1 year: ~9.46 trillion km. Used measuring cosmic distances. Sun is 8 light-minutes away. Nearest star: 4.37 light-years. Observable universe: 46.5 billion light-years radius.",
                "what is asteroid": "Asteroids are rocky objects orbiting Sun, mostly between Mars-Jupiter. Sizes: dust to 600 km diameter. Made of metals, silicates. Formed from leftover material from solar system creation. Collisions create meteorites reaching Earth.",
                "what is comet": "Comets are icy bodies from outer solar system. Orbit Sun, often elliptical. Develop tails when approaching Sun (ice sublimes). Famous: Halley's (every 76 years). Tails point away from Sun due to solar wind.",
                
                // Literature & Arts
                "what is literature": "Literature is written artistic expression: novels, poems, plays, essays. Conveys ideas, emotions, experiences. Genres: fiction, non-fiction, drama, poetry. Elements: plot, character, theme, setting. Preserves culture and ideas across generations.",
                "what is poetry": "Poetry is literary form using rhythm, rhyme, imagery. Types: sonnet (14 lines), haiku (5-7-5 syllables), free verse (no structure). Devices: metaphor, simile, alliteration. Purpose: express emotion, convey beauty, provoke thought.",
                "what is novel": "A novel is long fictional narrative prose. Has plot, characters, setting, conflict. Genres: romance, mystery, sci-fi, fantasy, historical. Long enough to develop complex stories (typically 50,000+ words). Different from short story.",
                "what is drama": "Drama is literature meant for performance (plays). Elements: characters, dialogue, action, conflict. Genres: tragedy (sad ending), comedy (happy), tragicomedy. Performed on stage with actors, sets, props, lights.",
                "what is art": "Art is creative expression using visual medium: painting, sculpture, photography, drawing. Elements: color, line, shape, texture, form. Genres: portrait, landscape, abstract, surrealism. Communicates ideas, emotions, cultural values.",
                "what is painting": "Painting is applying pigment to surface (canvas, paper, wall) using brush, knife. Mediums: oil, acrylic, watercolor. Styles: realism, impressionism, cubism, abstract. Famous painters: Da Vinci, Van Gogh, Picasso, Frida Kahlo.",
                "what is sculpture": "Sculpture is 3D art creating forms from materials (stone, metal, wood, clay). Techniques: carving (subtractive), casting, welding. Famous sculptors: Michelangelo, Rodin, Henry Moore. Purpose: represent, beautify, provoke thought.",
                
                // Philosophy & Religion
                "what is philosophy": "Philosophy is systematic study of fundamental questions about reality, knowledge, ethics, existence. Methods: questioning, reasoning, debate. Branches: metaphysics, epistemology, ethics, logic. Encourages critical thinking and wisdom.",
                "what is ethics": "Ethics is study of right/wrong conduct and moral principles. Frameworks: utilitarianism (maximize happiness), deontology (duties), virtue ethics (character). Addresses: honesty, fairness, justice, virtue. Guide moral decision-making.",
                "what is religion": "Religion is belief system about divine/sacred, often with God(s), rituals, moral codes. Major religions: Christianity, Islam, Hinduism, Buddhism, Judaism. Serves: community, meaning, morality, comfort. ~85% world population religious.",
                "what is christianity": "Christianity believes Jesus Christ is savior of humanity. Founded ~33 AD. Holy book: Bible. Branches: Catholic, Protestant, Orthodox. Central beliefs: God loves humanity, Christ's resurrection, salvation through faith. 2+ billion followers.",
                "what is islam": "Islam believes Muhammad is God's final prophet. Holy book: Quran. Founded 610 AD. Five Pillars: faith, prayer, alms, fasting, pilgrimage. Believers worship Allah. Largest Muslim nation: Indonesia. ~1.9 billion followers.",
                "what is buddhism": "Buddhism teaches path to end suffering (dharma) through wisdom, meditation. Founded ~500 BC by Siddhartha (Buddha). No deity worship; self-improvement focus. Concepts: karma, nirvana, reincarnation. ~520 million followers.",
                "what is hinduism": "Hinduism is oldest major religion (~4000 years). Believes in deities (Brahma, Vishnu, Shiva), karma, reincarnation. Holy texts: Vedas. Pursuit: dharma (duty), moksha (liberation). ~1.2 billion followers, mostly India.",
                
                // Government & Politics
                "what is government": "Government is system ruling society, making laws, providing services. Types: democracy (people rule), autocracy (one ruler), oligarchy (few rule). Functions: legislation, execution, judiciary. Responsible for order, justice, welfare.",
                "what is democracy": "Democracy is government by people via voting. Direct (all vote on issues) or representative (vote for representatives). Features: free elections, rights, separation of powers. Checks corruption. Challenges: voter apathy, misinformation.",
                "what is president": "A president is head of state/government in republic. Elected by people (usually). Powers: veto laws, command military, appoint officials. Term: typically 4-5 years. Examples: US, France, Brazil presidents.",
                "what is parliament": "Parliament is legislative body making laws. Types: bicameral (two houses), unicameral (one). Examples: UK (House of Commons, Lords), India. Members debate, vote on bills. Represents people's interests.",
                "what is constitution": "Constitution is fundamental law governing state. Establishes government structure, rights, duties. Examples: US (1787), India (1950). Supreme; other laws must comply. Can be amended (usually requires consensus).",
                "what is bill of rights": "Bill of Rights is document protecting fundamental freedoms. US example (1791): freedom of speech, religion, press, assembly, petition, bear arms. Protects individuals from government overreach. Foundation of human rights.",
                "what is sovereignty": "Sovereignty is supreme power/authority of state over territory, people. Means independence from external control. International law recognizes state sovereignty. Limited by treaties, human rights. Basis of nation-states.",
                
                // Economics & Money
                "what is economy": "An economy is system of production, distribution, consumption of goods/services. Types: market (capitalism), planned (socialism), mixed. Measures: GDP, inflation, employment, trade. Goal: meet human needs, well-being.",
                "what is gdp": "GDP (Gross Domestic Product) is total value of goods/services produced in country yearly. Measures economy size. Largest: US, China, Japan. Per capita GDP = GDP/population (income measure). Growing GDP = economic growth.",
                "what is inflation": "Inflation is sustained rise in price level over time. Causes: increased money supply, demand > supply, taxes. Effects: purchasing power decreases, savings lose value. Measured by CPI (Consumer Price Index). Central banks control via interest rates.",
                "what is unemployment": "Unemployment is percentage of workforce without job seeking employment. Types: frictional (between jobs), structural (skill mismatch), cyclical (economic downturn). Affects: poverty, crime, health. Measured monthly by governments.",
                "what is stock": "A stock is share of company ownership. Buy = become shareholder, own fraction. Stock price varies with company performance. Buying low, selling high = profit. Dividends = share of profits. Stock market = where shares trade.",
                "what is bond": "A bond is debt security; investor loans money to borrower (company, government). Borrower pays interest (coupon) periodically, returns principal at maturity. Lower risk than stocks. Interest rates affect bond values.",
                "what is cryptocurrency": "Cryptocurrencies are digital money using cryptography. Bitcoin (first, 2009), Ethereum, others. Blockchain: distributed ledger, transparent, irreversible. Advantages: fast, low-cost, borderless. Challenges: volatility, regulation, security.",
                "what is tax": "Tax is compulsory payment to government. Types: income, sales, property, corporate. Purpose: public services (roads, schools, military), infrastructure. Progressive tax: higher earners pay more. Different rates by country.",
                "what is interest rate": "Interest rate is cost of borrowing money (loan) or return on savings. Expressed as percentage yearly. Central banks set base rates affecting economy. Higher rates: discourage borrowing, encourage saving. Controls inflation.",
                "what is trade": "Trade is exchange of goods/services between parties. Domestic (within country), international (between countries). Benefits: specialization, efficiency, variety. Issues: tariffs, imbalance, protectionism. Free trade vs protective.",
                
                // Culture & Society
                "what is culture": "Culture is shared beliefs, values, customs, behaviors of society/group. Includes: language, art, music, food, traditions, rituals. Varies by region, ethnicity, nationality. Transmitted generation to generation. Shapes identity.",
                "what is tradition": "Tradition is custom/practice passed through generations. Maintains cultural identity and values. Examples: holidays, rituals, food, clothing. Can evolve while preserving core meaning. Important for community cohesion.",
                "what is festival": "A festival is celebratory event, usually annual or periodic. Celebrates culture, religion, harvest, historical event. Examples: Christmas, Diwali, Carnival, Oktoberfest. Features: gatherings, food, music, decorations, spiritual significance.",
                "what is marriage": "Marriage is legal/social union between individuals. Customs vary culturally. Traditionally implied partnership, companionship, reproduction. Legal benefits: taxes, inheritance, property rights. Ceremonies: religious or civil.",
                "what is family": "A family is social group linked by blood, marriage, adoption. Types: nuclear (2 parents + children), extended (relatives), single-parent, blended. Purposes: child-rearing, emotional support, cultural transmission. Foundation of society.",
                "what is education": "Education is process acquiring knowledge, skills, values. Types: formal (schools), informal (experience), non-formal (training). Levels: primary, secondary, tertiary. Benefits: employment, opportunity, informed citizenship, personal growth.",
                "what is community": "Community is group sharing common interests, location, identity. Characteristics: social connections, shared values, cooperation. Provides: support, belonging, mutual aid. Types: geographic, online, interest-based.",
                
                // Natural Disasters
                "what is flood": "Flood is overflow of water on normally dry land. Causes: heavy rainfall, snowmelt, dam failure, storm surge. Damages buildings, crops, infrastructure. Risk areas: rivers, coasts, low-lying regions. Prevention: dams, levees, drainage.",
                "what is tornado": "Tornado is violent rotating column of air extending from thunderstorm. Wind speeds: 65-480+ km/h (Fujita scale). Forms in minutes; lasts minutes to hours. Damages path: 1-200 km wide. Occurs frequently in US, less Asia.",
                "what is hurricane": "Hurricane (Atlantic) / Typhoon (Pacific) / Cyclone (Indian) is tropical rotating storm. Wind speeds: 119+ km/h. Form over warm ocean water. Bring heavy rain, storm surge, flooding. Season: varies by region (summer-fall typical).",
                "what is drought": "Drought is prolonged water scarcity over region. Causes: low rainfall, high temperature, deforestation, overuse. Effects: crop failure, water shortage, food insecurity, economic loss. Can last months to years. Increasing with climate change.",
                
                // Psychology
                "what is psychology": "Psychology is study of mind and behavior. Branches: clinical (disorders), social (group behavior), cognitive (thinking), developmental (growth). Methods: observation, experiments, surveys. Helps understand human nature.",
                "what is emotion": "Emotion is physiological/psychological response to stimuli. Basic emotions: happiness, sadness, anger, fear, surprise, disgust. Accompanied by: facial expressions, body language, physiological changes. Influenced by: experience, culture, brain chemistry.",
                "what is stress": "Stress is physical/mental tension from demands. Sources: work, relationships, health, finances. Short-term: helpful (motivation); chronic: harmful (anxiety, depression, disease). Management: exercise, meditation, social support, professional help.",
                "what is motivation": "Motivation is driving force behind behavior. Types: intrinsic (internal satisfaction), extrinsic (external reward). Theories: Maslow's hierarchy (needs), self-determination (autonomy, competence). Higher motivation = persistence, achievement.",
                "what is learning": "Learning is acquiring knowledge/skills through experience, study, practice. Types: associative (stimulus-response), observational (watching), cognitive (understanding). Requires: attention, practice, repetition, feedback. Lifelong process.",
                
                // Food & Nutrition
                "what is protein": "Protein is macronutrient made of amino acids. Essential for: muscle growth, enzyme production, antibodies. Sources: meat, eggs, beans, nuts, grains. Daily need: 0.8-1g per kg body weight. 9 amino acids: essential (must eat).",
                "what is carbohydrate": "Carbohydrate is sugar/starch providing energy. Simple: glucose, fructose (quick energy). Complex: whole grains, vegetables (sustained energy). Provide 4 cal/gram. Needed for brain, exercise. Excess converts to fat storage.",
                "what is fat": "Fat is nutrient providing energy, hormone production, insulation. Types: saturated (solid, limit), unsaturated (better), trans (avoid). Provide 9 cal/gram (most). Sources: oils, nuts, fish, avocados. Essential in moderation.",
                "what is vegetarian": "Vegetarian avoids eating meat but eats eggs, dairy. Reasons: ethics, health, environment. Types: lacto-ovo (eggs+dairy), vegan (none). Requires: balanced proteins, B12, iron. Well-planned diet is healthy and nutritious.",
                "what is vegan": "Vegan avoids animal products: meat, eggs, dairy, honey. Reasons: animal rights, environment, health. Sources: beans, nuts, tofu, grains, vegetables. Requires: B12 supplement, varied diet. Growing lifestyle choice.",
                
                // Weather
                "what is weather": "Weather is short-term atmospheric condition: temperature, precipitation, wind, humidity. Changes daily. Forecast uses data from satellites, weather stations. Affects: activities, agriculture, transportation. Different from climate (long-term).",
                "what is thunderstorm": "Thunderstorm is severe weather with lightning, thunder, rain. Forms from cumulonimbus clouds. Lightning = electrical discharge (heat air, create sound). Risks: lighting strike, wind damage, hail, flooding. Avoid high places during storms.",
                "what is hail": "Hail is precipitation of ice pellets (6mm+). Forms in strong updrafts of thunderstorms. Frozen raindrops. Dangerous: damages crops, cars, buildings, roofs. Common: spring, summer in temperate regions. Larger hail = stronger storms.",
                
                // JOB & CAREER - QUOTES (Inspired by famous figures)
                "best job quotes": "\"Choose a job you love, and you'll never work a day in your life.\" - Confucius | \"The only way to do great work is to love what you do.\" - Steve Jobs | \"Don't watch the clock; do what it does. Keep going.\" - Sam Levenson",
                "work quotes": "\"Work is love made visible.\" - Kahlil Gibran | \"Jobs are not just about earning a living; they're about making a living.\" - Unknown | \"Success is 1% inspiration, 99% perspiration.\" - Thomas Edison",
                "job interview quotes": "\"The interview is your chance to be yourself and see if the job is right for you.\" - Unknown | \"In an interview, stay authentic and show your true passion.\" - Ryan Holiday | \"Your resume got you the interview; your personality gets you the job.\" - Unknown",
                "career growth quotes": "\"Your career is a journey, not a destination.\" - Unknown | \"Invest in yourself; it's the best investment you'll ever make.\" - Unknown | \"Career advancement belongs to those who keep learning.\" - Unknown",
                "entrepreneurship quotes": "\"Don't be afraid to give up the good to go for the great.\" - John D. Rockefeller | \"The biggest risk is not taking any risk.\" - Mark Zuckerberg | \"Your work is going to fill a large part of your life.\" - Steve Jobs",
                "office quotes": "\"I hated every minute of training, but I said, 'Don't quit. Suffer now and live the rest of your life as a champion.'\" - Muhammad Ali | \"The only place where success comes before work is in the dictionary.\" - Vidal Sassoon",
                "employee quotes": "\"Invest in your employees and they'll invest in your company.\" - Unknown | \"A productive employee is a valued employee.\" - Unknown | \"Great employees are the foundation of great companies.\" - Unknown",
                "boss quotes": "\"A good boss makes his men realize they have more ability than they think they have.\" - Charles Erwin Wilson | \"Leadership is about making others successful.\" - Satya Nadella",
                "leadership quote": "\"A leader is one who knows the way, goes the way, shows the way.\" - John C. Maxwell | \"Leadership is not about being in charge. It's about taking care of those in your charge.\" - Simon Sinek",
                "success at work": "\"Success is no accident. It is hard work, perseverance, learning, studying, sacrifice and most of all, love.\" - Pelé | \"The way to get started is to quit talking and begin doing.\" - Walt Disney",
                "salary quotes": "\"Money is only a tool. It will take you wherever you wish, but it will not replace you as the driver.\" - Ayn Rand | \"Don't work for money; make money work for you.\" - Robert Kiyosaki",
                "retirement quotes": "\"Retirement is not the end of the road. It is the beginning of the open highway.\" - Unknown | \"Retirement: It's not about the money. It's about getting your life back.\" - Unknown",
                "teamwork quotes": "\"Teamwork makes the dream work.\" - Unknown | \"Alone we can do so little; together we can do so much.\" - Helen Keller | \"Coming together is a beginning, staying together is progress, working together is success.\" - Henry Ford",
                "productivity quotes": "\"The secret of getting ahead is getting started.\" - Mark Twain | \"Don't wait for the perfect moment, take the moment and make it perfect.\" - Unknown | \"Productivity is never an accident. It is always the result of commitment.\" - Unknown",
                
                // JOBS/CAREERS
                "software engineer": "Software engineers design, build, and maintain software applications and systems. Requirements: programming knowledge (Python, Java, C++), problem-solving skills, degree in CS or related field. Salary: $100-180k+. Demand: very high. Skills: coding, debugging, testing, design patterns.",
                "data scientist": "Data scientists analyze data to extract insights and build predictive models. Requirements: statistics, Python/R, machine learning knowledge. Salary: $110-160k+. Use: libraries like pandas, scikit-learn, TensorFlow. Roles: analysis, modeling, visualization.",
                "product manager": "Product managers oversee product development from concept to launch. Requirements: leadership, strategy, communication skills. Salary: $120-200k+. Responsibilities: roadmap, user research, feature prioritization, cross-team coordination.",
                "ux designer": "UX designers create user-centered product experiences. Requirements: design skills, user research, prototyping tools (Figma, Adobe XD). Salary: $80-140k+. Focus: usability, accessibility, user satisfaction, interface design.",
                "devops engineer": "DevOps engineers manage infrastructure, deployment, and system reliability. Requirements: Linux, Docker, Kubernetes, CI/CD pipelines. Salary: $120-180k+. Tools: Jenkins, GitLab, AWS, monitoring systems. Focus: automation, scalability.",
                "accountant": "Accountants manage financial records and tax compliance. Requirements: accounting degree, CPA certification desirable. Salary: $50-90k+. Duties: bookkeeping, tax preparation, auditing, financial reporting.",
                "nurse": "Nurses provide patient care in hospitals and clinics. Requirements: nursing degree (ADN/BSN), RN license, certifications. Salary: $60-90k+. Specialties: pediatrics, ICU, oncology, surgery. Focus: patient care, safety, comfort.",
                "teacher": "Teachers educate students in schools. Requirements: bachelor's degree, teaching license, subject knowledge. Salary: $40-70k+. Duties: lesson planning, grading, assessment, student development. Impact: shaping future generations.",
                "lawyer": "Lawyers provide legal advice and representation. Requirements: law degree (JD), bar exam pass. Salary: $80-200k+ (varies by specialty). Specialties: corporate, criminal, family, environmental. Duties: case management, research, advocacy.",
                "doctor": "Doctors diagnose and treat diseases. Requirements: medical degree (MD/DO), residency, licensure. Salary: $150-290k+ (varies by specialty). Specialties: surgery, pediatrics, cardiology, psychiatry. Duties: diagnosis, treatment, patient care.",
                "architect": "Architects design buildings and structures. Requirements: architecture degree, licensure. Salary: $70-129k+. Duties: design, planning, project management, CAD work. Focus: safety, aesthetics, sustainability.",
                "chef": "Chefs prepare meals and manage kitchens. Requirements: culinary arts training, experience. Salary: $40-90k+. Specialties: pastry, cuisine types, fine dining. Skills: knife skills, food safety, creativity, management.",
                "electrician": "Electricians install and repair electrical systems. Requirements: apprenticeship, licensing. Salary: $50-90k+. Skills: wiring, safety, troubleshooting, code knowledge. Settings: residential, commercial, industrial.",
                "plumber": "Plumbers install and repair water systems. Requirements: apprenticeship, licensing. Salary: $50-100k+. Skills: pipe fitting, problem-solving, safety, customer service. Work: residential, commercial, maintenance.",
                "mechanic": "Mechanics repair and maintain vehicles. Requirements: technical training, certifications. Salary: $40-80k+. Specialties: automotive, aircraft, diesel. Skills: diagnostics, repair, tool proficiency, attention to detail.",
                "pilot": "Pilots operate aircraft for transport or other purposes. Requirements: pilot license, training hours, medical certification. Salary: $80-200k+ (varies by airline/role). Responsibilities: safety, navigation, passenger comfort, regulations.",
                "marketer": "Marketers promote products and services. Requirements: marketing degree, analytics skills, creativity. Salary: $50-120k+. Specialties: digital, content, social media, SEO. Duties: campaigns, analytics, branding, customer engagement.",
                "sales representative": "Sales reps sell products/services to customers. Requirements: communication skills, product knowledge, persuasion. Salary: $40-100k+ (commission-based). Skills: negotiation, relationship building, closing deals, persistence.",
                "hr manager": "HR managers handle employee relations and recruitment. Requirements: HR degree, employee knowledge, communication skills. Salary: $60-120k+. Duties: hiring, training, policy compliance, conflict resolution, benefits management.",
                "project manager": "Project managers oversee projects from planning to completion. Requirements: organization, leadership, communication, PMP certification desirable. Salary: $80-140k+. Tools: Asana, Monday.com, Jira. Skills: planning, coordination, risk management.",
                "graphic designer": "Graphic designers create visual content. Requirements: design degree, software skills (Adobe Creative Suite). Salary: $45-100k+. Work: logos, websites, marketing materials, branding. Skills: color theory, typography, composition.",
                "writer": "Writers create content for various media. Requirements: writing skills, degree optional. Salary: $40-100k+ (varies by niche). Types: journalism, technical, fiction, copywriting, blogging. Skills: research, editing, storytelling.",
                "journalist": "Journalists research and report news stories. Requirements: journalism degree, ethics knowledge, writing skills. Salary: $35-80k+. Work: newspapers, online, TV, radio. Skills: investigation, interviewing, deadline management.",
                "consultant": "Consultants provide expert advice to businesses. Requirements: industry expertise, MBA desirable. Salary: $80-200k+ (often project-based). Specialties: management, IT, financial, strategy. Skills: analysis, communication, problem-solving.",
                "analyst": "Analysts examine data and trends for insights. Requirements: analytical skills, relevant degree. Salary: $50-120k+. Types: business, financial, systems, data. Tools: Excel, Tableau, SQL, Python.",
                "manager": "Managers oversee teams and operations. Requirements: leadership, experience, relevant skills. Salary: $60-150k+. Duties: hiring, evaluation, planning, resource allocation, team development.",
                "director": "Directors oversee entire departments or divisions. Requirements: extensive experience, advanced degree optional. Salary: $120-250k+. Duties: strategic planning, budgeting, performance, executive decisions.",
                "cto": "CTO (Chief Technology Officer) leads technology strategy. Requirements: technical expertise, leadership, vision. Salary: $150-290k+ (plus equity). Duties: technology decisions, team management, innovation, security.",
                "ceo": "CEO (Chief Executive Officer) leads entire organization. Requirements: business acumen, leadership, experience. Salary: $200-500k+ (plus bonuses/equity). Duties: strategy, vision, stakeholder relations, performance.",
                
                // MATH & NUMBERS
                "what is algebra": "Algebra is branch of mathematics using variables and symbols to solve equations. Deals with relationships and structures. Concepts: variables (x, y), equations, functions, polynomials. Used in: science, engineering, economics. Foundation for advanced math.",
                "what is geometry": "Geometry studies shapes, space, and dimensions. Concepts: points, lines, angles, polygons, circles, 3D shapes. Theorems: Pythagorean, parallel lines. Applications: construction, engineering, art. Proves relationships spatially.",
                "what is calculus": "Calculus studies rates of change (derivatives) and accumulation (integrals). Tools: limits, derivatives, integrals. Applications: physics, engineering, economics. Isaac Newton and Leibniz developed independently. Essential for advanced science.",
                "what is statistics": "Statistics analyzes data to find patterns. Concepts: mean, median, mode, variance, standard deviation, probability. Uses: sampling, hypothesis testing, regression. Applications: research, business, medicine. Informs data-driven decisions.",
                "what is probability": "Probability measures likelihood of events. Range: 0 (impossible) to 1 (certain). Concepts: outcomes, sample space, conditional probability. Bayes' theorem: updates beliefs. Law of large numbers: predictions improve with more trials.",
                "what is pi": "Pi (π) is mathematical constant ≈ 3.14159. Ratio of circle's circumference to diameter. Appears in: circle formulas, trigonometry, physics. Irrational number (infinite non-repeating decimals). Named after Greek letter. Extensively computed; known to trillions decimal places.",
                "what is fibonacci": "Fibonacci sequence: 0, 1, 1, 2, 3, 5, 8, 13... Each number = sum of previous two. Found in: nature (spirals, leaves), art, finance. Golden ratio: ratio of consecutive fibonacci numbers → φ ≈ 1.618. Named after Leonardo Fibonacci.",
                "prime number": "Prime number is integer > 1, divisible only by 1 and itself. Examples: 2, 3, 5, 7, 11, 13, 17. Infinite primes exist. Fundamental to cryptography, factorization. Unique factorization theorem: every integer = unique prime product.",
                "what is factorial": "Factorial (n!) = n × (n-1) × ... × 2 × 1. Example: 5! = 5×4×3×2×1 = 120. Uses: permutations, combinations, probability. 0! = 1 (definition). Grows very rapidly. Used in: discrete math, statistics, calculus.",
                "what is derivative": "Derivative measures rate of change of function. Represents slope of tangent line at point. Notation: f'(x) or df/dx. Concept: instantaneous rate of change. Applications: optimization, physics (velocity, acceleration), economics. Foundation of calculus.",
                "what is integral": "Integral represents area under curve or accumulation. Opposite of derivative (anti derivative). Definite integral: specific area between limits. Indefinite integral: general antiderivative (includes constant C). Applications: physics, engineering, probability.",
                "what is matrix": "Matrix is rectangular array of numbers. Dimensions: m × n (m rows, n columns). Operations: addition, multiplication, transposition. Uses: solving systems of equations, computer graphics, data science. Determinant = special property; inverse = reciprocal.",
                "what is vector": "Vector has magnitude and direction. Represented: [x, y] (2D) or [x, y, z] (3D). Operations: addition, subtraction, dot product, cross product. Applications: physics, graphics, navigation. Distinguished from scalar (magnitude only).",
                "what is percentage": "Percentage = number per 100. Symbol: %. Formula: (part/whole) × 100. Example: 25% = 0.25 = 1/4. Calculations: discounts, interest, growth rates. Percent change = (new-old)/old × 100. Used: finance, statistics, everyday comparisons.",
                "what is ratio": "Ratio compares two quantities. Notation: a:b or a/b. Example: 3:5 means 3 parts to 5 parts. Equivalent ratios: scale proportionally. Proportion: equation of two ratios. Uses: cooking recipes, maps, model scaling, finance.",
                "what is square root": "Square root of number (√n) = value that when multiplied by itself = n. Example: √16 = 4 (since 4×4=16). Radical: √ symbol. Perfect square: integer result (1, 4, 9, 16...). Irrational results: non-terminating decimals (√2 ≈ 1.414).",
                "what is exponent": "Exponent shows how many times number multiplies itself. Notation: b^n (b to power n). Example: 2^3 = 2×2×2 = 8. Base: b, exponent: n. Laws: product rule (a^m × a^n = a^(m+n)), power rule ((a^m)^n = a^(mn)). Zero exponent: b^0 = 1.",
                "what is logarithm": "Logarithm inverse of exponent. log_b(x) = y means b^y = x. Example: log_10(100) = 2 (since 10^2=100). Common log: base 10. Natural log (ln): base e. Properties: product rule, quotient rule, power rule. Applications: decibels, pH, Richter scale.",
                
                // MORE KNOWLEDGE BASE
                "why study": "Education provides: knowledge, skills, credentials, opportunities, critical thinking, confidence. Benefits: better employment, higher income, personal growth, informed citizenship. Enables: career choices, problem-solving, understanding world.",
                "how to study": "1) Create quiet environment 2) Set goals 3) Use active learning (not just reading) 4) Take breaks every 25-50 min 5) Teach others to reinforce learning 6) Use multiple resources 7) Review regularly 8) Sleep well 9) Practice problems frequently.",
                "how to memorize": "1) Spaced repetition: review at intervals 2) Mnemonics: memory aids 3) Chunking: break info into parts 4) Association: link to known concepts 5) Visual imagery: create mental pictures 6) Active recall: test yourself 7) Teach others 8) Sleep after learning 9) Exercise improves memory.",
                "how to improve english": "1) Read daily (newspapers, books, articles) 2) Watch movies/shows with subtitles 3) Practice speaking (join clubs, talk to natives) 4) Write regularly (journal, essays, posts) 5) Learn grammar rules 6) Expand vocabulary (flashcards, daily words) 7) Listen to podcasts/music 8) Use language apps.",
                "how to be confident": "1) Practice and prepare thoroughly 2) Focus on strengths 3) Challenge negative self-talk 4) Set achievable goals 5) Celebrate small wins 6) Help others (builds purpose) 7) Good posture affects confidence 8) Dress professionally 9) Fake it till you make it 10) Continuous learning.",
                "how to manage stress": "1) Exercise regularly 2) Deep breathing and meditation 3) Adequate sleep (7-9 hours) 4) Time management 5) Social support 6) Hobbies/relaxation 7) Limit caffeine 8) Set boundaries 9) Professional help if needed 10) Positive self-talk.",
                "how to save money": "1) Track spending 2) Create budget 3) Cut unnecessary expenses 4) Automate savings transfers 5) Cook at home 6) Use coupons 7) Buy generic brands 8) Cancel unused subscriptions 9) Negotiate bills 10) Invest excess (compound growth).",
                "how to invest": "1) Start with emergency fund 2) Educate yourself (books, courses) 3) Open brokerage account 4) Start small, diversify 5) Buy index funds for beginners 6) Avoid high-fee products 7) Dollar-cost averaging 8) Long-term perspective 9) Avoid emotional trading 10) Rebalance portfolio annually.",
                "how to negotiate": "1) Prepare thoroughly 2) Know market rates 3) Listen more than talk 4) Ask questions 5) Don't accept first offer 6) Make counteroffer 7) Focus on interests, not positions 8) Find win-win solutions 9) Stay calm 10) Get agreements in writing.",
                "how to communicate": "1) Listen actively 2) Speak clearly and concisely 3) Use body language 4) Ask clarifying questions 5) Adapt to audience 6) Avoid jargon 7) Admit mistakes 8) Show empathy 9) Give feedback constructively 10) Practice regularly.",
                "how to network": "1) Attend industry events 2) Join professional groups 3) Use LinkedIn effectively 4) Reach out to connections 5) Help others (reciprocity) 6) Follow up after meetings 7) Be genuine 8) Listen more than self-promote 9) Build relationships, not just contacts 10) Maintain connections over time.",
                "how to overcome fear": "1) Identify fear source 2) Gather knowledge (fear decreases with understanding) 3) Start small 4) Gradual exposure 5) Breathing techniques 6) Positive self-talk 7) Visualization (success) 8) Social support 9) Professional help 10) Action defeats fear.",
                "how to be happy": "1) Gratitude practice 2) Help others 3) Maintain relationships 4) Exercise regularly 5) Spend time in nature 6) Pursue meaningful goals 7) Practice mindfulness 8) Get quality sleep 9) Limit social media 10) Learn to forgive.",
                // SPACE & ASTRONOMY
                "what is pulsar": "Pulsar is rapidly rotating neutron star emitting radio waves. Discovered by Jocelyn Bell. Pulse frequency: very regular (like cosmic clocks). Used in: navigation, tests of relativity. Lighthouse effect: beam sweeps across space. Millisecond pulsars: spin 600+ times/second.",
                "what is neutron star": "Neutron star is extremely dense collapsed core of massive star. Mass: ~1.4-2 sun masses, radius: ~10 km. Density: teaspoon weighs 6 billion tons. Forms from: supernova explosion. Future evolution: black hole if massive enough.",
                "what is white dwarf": "White dwarf is dense remnant of dead star. Mass: similar to sun, size: earth-size. Forms from: low-mass star death. Cools slowly over billions of years. In binary systems: can accrete material, eventually explode (Type Ia supernova).",
                "what is red giant": "Red giant is evolved massive star. Expanded outer layers, cooler surface (red). Forms when: star fuses hydrogen in shell. Helium burning occurs in core. Eventually: sheds outer layers (planetary nebula), becomes white dwarf.",
                "what is supernova": "Supernova is massive stellar explosion. Type Ia: white dwarf explodes (accretion from companion). Type II: core collapse of massive star. Brightness: can outshine entire galaxy. Creates: heavy elements, neutron stars, black holes. Remnants: nebulae.",
                "what is degenerate matter": "Degenerate matter is extremely dense material where quantum effects dominate. Electron degeneracy pressure: whitewharf support. Neutron degeneracy pressure: neutron star support. Pauli exclusion principle: prevents collapse. Properties: temperature-independent density.",
                "what is gravitational lensing": "Gravitational lensing is bending of light by massive objects (gravity). Einstein predicted; observed in 1919. Uses: studying dark matter, distant galaxies, exoplanets. Microlensing: small foreground objects magnify distant stars. Strong lensing: multiple images, Einstein rings, arcs.",
                "what is dark energy": "Dark energy is mysterious force accelerating universe expansion. ~68% of universe's energy density. Einstein's cosmological constant? Quintessence? Unknown. Evidence: Type Ia supernova dimness. Opposite effect of gravity. Leading cosmological puzzle.",
                "what is hubble space telescope": "Hubble Space Telescope orbits Earth; studies universe. Orbit: 569 km altitude. Mirror: 2.4 meters. Launched: 1990. Achievements: Hubble constant measurement, age of universe, deep field observations. Legacy: transformative observations. Successor: James Webb Space Telescope.",
                "what is james webb": "James Webb Space Telescope launched 2021. Specialized in: infrared observations. Advantages: studies early universe, star/planet formation, exoplanet atmospheres. Orbit: Sun-Earth L2 point. Temperature: extremely cold (45K) for infrared sensitivity. Successor to Hubble.",
                
                // BIOLOGY
                "what is photosynthesis": "Photosynthesis: plants convert sunlight → glucose + oxygen. Occurs in: chloroplasts (chlorophyll). Equation: 6CO2 + 6H2O + light → C6H12O6 + 6O2. Light reactions: water splits, ATP/NADPH produced. Calvin cycle: CO2 fixed to glucose. Powers: nearly all life on Earth.",
                "what is mitochondria": "Mitochondria are cellular powerhouses. Function: ATP production (energy). Location: cytoplasm. Structure: double membrane, inner cristae, matrix. DNA: own DNA (maternal inheritance). Origin: endosymbiotic theory. Numbers: 100s-1000s per cell. Process: aerobic respiration (glucose → ATP).",
                "what is photosynthesis vs respiration": "Photosynthesis: light energy → chemical energy (glucose), produces O2, occurs in plants. Respiration: glucose → ATP (energy), uses O2, occurs in all organisms. Opposite processes. Both essential: photosynthesis stores energy, respiration releases it for use.",
                "what is chlorophyll": "Chlorophyll is green pigment in plants (chloroplasts). Absorbs light (blue, red). Reflects green light (why plants are green). Aids photosynthesis. Types: chlorophyll a (main), b, c, d. Central atom: magnesium. Found in: algae, cyanobacteria, plants.",
                "what is enzyme": "Enzyme is protein catalyst accelerating reactions. Functions: break bonds (catabolic), form bonds (anabolic). Specificity: each enzyme catalyzes one reaction. Cofactors: sometimes need metal ions/vitamins. Denaturation: heat/pH destroys structure. Name: usually ends in '-ase'.",
                "what is hormone": "Hormone is signaling molecule regulating body functions. Types: peptide (insulin), steroid (cortisol), amino acid derivatives (epinephrine). Production: endocrine glands. Travel: through bloodstream. Effects: growth, metabolism, reproduction, mood, stress response.",
                "what is metabolism": "Metabolism is chemical reactions in cells for energy/growth. Catabolism: breaks molecules (releases energy). Anabolism: builds molecules (requires energy). Basal metabolic rate: energy at rest. Factors: age, sex, genetics, activity level, muscle mass. Thyroid hormone regulates.",
                "what is phototropism": "Phototropism is plant growth toward light. Mechanism: auxin (hormone) redistribution in response to light. Shaded side accumulates auxin → more growth → bends toward light. Adaptive: maximizes light exposure. Demonstrated by: Darwin's experiments (1880).",
                "what is homeostasis": "Homeostasis is body's maintenance of stable internal conditions. Examples: body temperature (37°C), pH (~7.4), blood glucose (70-100 mg/dL). Mechanisms: negative feedback (corrects deviation), positive feedback (rare, amplifies change). Essential for: survival, function.",
                "what is cellular respiration": "Cellular respiration is glucose breakdown for ATP production. Stages: glycolysis (cytoplasm, 2 ATP), Krebs cycle (mitochondrial matrix, 2 ATP), electron transport (inner membrane, ~34 ATP). Aerobic: requires O2; produces 36-38 ATP. Anaerobic: lactate fermentation (~2 ATP).",
                "what is photosynthesis light dependent": "Light-dependent reactions (thylakoid): 1) Photosystem II absorbs light → water splits → O2, electrons 2) Electron transport chain → Photosystem I 3) Electrons reduce NADP+ → NADPH 4) Chemiosmosis → ATP synthesis. Products: ATP, NADPH, O2. Essential for: Calvin cycle.",
                "what is photosynthesis light independent": "Light-independent reactions (Calvin cycle, stroma): 1) CO2 fixation (RuBP → 3PG, enzyme RuBisCO) 2) Reduction (3PG → G3P, uses ATP/NADPH) 3) Regeneration (G3P → RuBP). Products: glucose. Occurs: regardless of light (but requires ATP/NADPH). Temperature-dependent.",
                "what is cell division": "Cell division is process of cell reproduction. Mitosis: produces identical daughter cells (growth, repair). Meiosis: produces gametes (4 haploid cells, genetic variation). Stages: prophase, metaphase, anaphase, telophase, cytokinesis. Controlled by: cyclins, checkpoints. Cancer: uncontrolled division.",
                "what is mutation": "Mutation is change in DNA sequence. Types: substitution (one base changed), insertion (added bases), deletion (removed bases), inversion (reversed), translocation (moved). Effects: silent (no change), missense (protein altered), nonsense (stop codon). Causes: replication errors, radiation, chemicals. Evolution driven by mutations.",
                "what is gene expression": "Gene expression is process of DNA → RNA → protein. Transcription: DNA → mRNA (nucleus). Translation: mRNA → protein (ribosome). Regulation: promoters, enhancers, repressors control expression. Epigenetic: environmental factors affect expression without changing DNA. Cell differentiation results from selective expression.",
                " growth": "Growth is the increase in size, quantity, value, or importance over time. It's a fundamental concept found in biology (organisms increasing in size), economics (increase in GDP), business (revenue/scale), personal development (skills/knowledge), and technology (advancement). Growth can be measured quantitatively (percentage increase, absolute change) and qualitatively (improvement in quality). Understanding growth helps in planning, setting goals, and measuring progress across all domains.",
                "personal growth": "Personal growth is the continuous process of self-improvement and development. It involves: 1) Developing new skills and abilities 2) Expanding knowledge and understanding 3) Improving emotional intelligence 4) Building better habits 5) Overcoming challenges and fears 6) Setting and achieving meaningful goals 7) Building self-confidence and resilience. Key strategies: read daily, seek mentorship, practice consistently, embrace feedback, step outside your comfort zone, reflect regularly, and maintain a growth mindset. Personal growth leads to better relationships, career opportunities, and overall happiness.",
                "business growth": "Business growth refers to the expansion of a company's revenue, market share, customer base, or operations. Types of growth: 1) Organic growth (internal expansion through sales) 2) Inorganic growth (acquisitions, mergers) 3) Market development (new markets) 4) Product development (new products). Key metrics: revenue growth rate, customer acquisition cost, lifetime value, market share. Strategies: product innovation, marketing excellence, strategic partnerships, operational efficiency, scaling operations. Challenges: maintaining quality during scaling, cash flow management, competition, regulatory compliance. Successful growth requires balanced focus on customer satisfaction, team development, and financial sustainability.",
                "economic growth": "Economic growth is the increase in a country's production of goods and services over time, measured by GDP (Gross Domestic Product) growth. Factors driving economic growth: 1) Increase in capital (machines, factories) 2) Labor force expansion 3) Technological innovation 4) Better education and skills 5) Natural resources. Benefits: higher living standards, more jobs, better public services, poverty reduction. Challenges: inflation, inequality, environmental impact. Countries aim for sustainable growth (3-5% annually) that balances economic, social, and environmental considerations. GDP per capita is a key measure of prosperity.",
                "population growth": "Population growth is the increase in the number of people in an area over time. Calculated as: (Births + Immigration) - (Deaths + Emigration). Current world growth: ~0.9% annually (81 million people). Factors affecting growth: birth rate, death rate, migration, age structure, healthcare, education, economic conditions. Types: exponential growth (rapid), logistic growth (slowing as resources limit). Challenges: resource scarcity, environmental strain, infrastructure needs, food security, unemployment. Many developed nations face low growth or decline, while some developing countries still experience rapid population increase.",
                "what is development": "Development is the process of positive change and improvement in society, economy, or individuals. Types: 1) Human development (health, education, living standards) 2) Economic development (income, infrastructure, industrialization) 3) Social development (equality, rights, quality of life) 4) Sustainable development (balancing economic, environmental, social goals). Measured by: HDI (Human Development Index), GDP per capita, literacy rates, life expectancy, poverty rates. Key concepts: quality of life, capabilities approach, social progress. Goal: sustainable development that meets present needs without compromising future generations.",
                "how to achieve growth": "Achieving growth requires strategic action: 1) Set clear, measurable goals with timelines 2) Invest in continuous learning and skill development 3) Take consistent daily action toward your objectives 4) Track progress and measure results 5) Adapt strategies based on feedback and data 6) Build on small wins for momentum 7) Seek feedback from mentors, customers, peers 8) Stay motivated through visualization and celebration 9) Be patient - growth takes time 10) Invest in yourself through education, health, relationships. Success is a journey of continuous improvement!",
                "growth mindset": "Growth mindset, developed by psychologist Carol Dweck, is the belief that abilities and intelligence can be developed through dedication, hard work, and learning from failure. Key principles: 1) Challenges are opportunities to grow 2) Effort leads to mastery 3) Feedback is constructive 4) Success of others inspires rather than threatens 5) Failure is not final - it's feedback. Benefits: greater resilience, more learning, better relationships, higher achievement. vs Fixed mindset (belief abilities are static). To develop: embrace challenges, persist through obstacles, see effort as path to success, learn from criticism, find inspiration in others' success. Essential for personal and professional growth.",
                "growth hacking": "Growth hacking is a data-driven, experimental approach to rapid business growth focusing on low-cost, high-impact strategies. Key principles: 1) Product-market fit first 2) Focus on entire funnel (acquisition, activation, retention, revenue, referral) 3) Rapid experimentation and iteration 4) Use data to guide decisions. Tactics: viral loops, referral programs, content marketing, SEO, A/B testing, social media engagement, community building, strategic partnerships. Famous examples: Dropbox (referral program), Hotmail (signature marketing), Airbnb (Craigslist integration). Unlike traditional marketing, growth hacking is creative, analytical, and focused on exponential growth with minimal budget.",
                "career growth": "Career growth is professional advancement through increased responsibilities, skills, compensation, and influence. Key factors: 1) Continuous skill development 2) Building a strong professional network 3) Taking on challenging projects 4) Developing leadership abilities 5) Communicating your value 6) Seeking feedback and mentoring 7) Adapting to change. Strategies: set 5-year goals, find mentors, volunteer for visibility, develop soft skills, stay current with industry trends, build personal brand, negotiate promotions. Warning signs of stagnation: no new challenges, skill plateau, exclusion from decisions. Remember: career growth is a marathon, not a sprint - invest in long-term development over quick wins.",
                "financial growth": "Financial growth is the increase in your wealth and financial security over time. Principles: 1) Live below your means (spend less than you earn) 2) Invest regularly (dollar-cost averaging) 3) Diversify investments (reduce risk) 4) Compound interest works over time 5) Emergency fund first (3-6 months expenses) 6) Pay off high-interest debt 7) Maximize tax-advantaged accounts. Steps: track spending, create budget, save 20%+ of income, invest in diversified portfolio (index funds), increase income over time. Growth rates: historically 7-10% annual return in stocks. Time is your biggest asset - start early! Wealth building is a long-term game of patience and consistency.",
                "spiritual growth": "Spiritual growth is the development of deeper connection to your inner self, purpose, and meaning in life. It involves: 1) Self-reflection and meditation 2) Exploring beliefs and values 3) Developing compassion and gratitude 4) Finding purpose and meaning 5) Connecting with nature and others 6) Letting go of negative patterns. Practices: prayer, meditation, journaling, reading spiritual texts, mindful living, service to others. Benefits: inner peace, better relationships, resilience, clarity, reduced stress. Everyone's path is unique - explore what resonates with you. Growth in this area leads to greater fulfillment and wisdom.",
                "emotional growth": "Emotional growth is developing greater awareness, understanding, and control over your emotions. Key aspects: 1) Emotional awareness (recognizing feelings) 2) Emotional expression (healthy communication) 3) Emotional regulation (managing reactions) 4) Empathy (understanding others) 5) Resilience (recovering from setbacks). Strategies: practice mindfulness, keep emotion journal, develop healthy coping mechanisms, seek therapy when needed, build supportive relationships. Benefits: better mental health, improved relationships, enhanced decision-making, greater life satisfaction. Emotional intelligence (EQ) is often more important than IQ for success and happiness.",
                "intellectual growth": "Intellectual growth is the expansion of knowledge, critical thinking, and cognitive abilities. Ways to grow: 1) Read widely and regularly 2) Learn new skills and languages 3) Engage in thoughtful discussions 4) Question assumptions 5) Solve puzzles and problems 6) Travel and experience new cultures 7) Take courses and certifications. Benefits: better problem-solving, creativity, career opportunities, broader perspective, adaptability. Keep your mind active like you keep your body fit. The learning never stops - stay curious!",
                "physical growth": "Physical growth refers to changes in body size and function. In humans: rapid growth in childhood, puberty growth spurt (2-3 years), reaching adult size by late teens. Factors: genetics, nutrition, health, hormones, exercise. Peak physical performance: 20s-30s for most. After 30: gradual decline in muscle mass, bone density, metabolism. Ways to support healthy growth: proper nutrition (protein, vitamins, minerals), adequate sleep (8-10 hours for teens), regular exercise, good posture. As adults, focus on maintaining rather than growing. Life-long fitness improves quality of life.",
                // CHEMISTRY ADVANCED
                "what is valence electron": "Valence electrons are outermost shell electrons. Determine: chemical properties, bonding behavior. Represented by: Lewis dot structures. Loss/gain/sharing: forms ions or covalent bonds. Main group elements: indicated by group number (IA = 1 valence, IIA = 2, etc).",
                "what is chemical bond": "Chemical bond is force holding atoms together. Ionic: electron transfer, opposite charges attract. Covalent: electron sharing. Metallic: electron sea. Hydrogen bond: weak, between H and N/O/F. Bond strength: affects molecule stability, reactivity.",
                "what is oxidation state": "Oxidation state is number of electrons lost/gained by atom. Positive: electrons lost. Negative: electrons gained. Rules: uncombined element = 0, monoatomic ion = charge, O = -2 (usually), H = +1 (usually). Redox reaction: oxidation state changes.",
                "what is redox reaction": "Redox (oxidation-reduction) is electron transfer reaction. Oxidation: loss of electrons, increase in oxidation state. Reduction: gain of electrons, decrease in oxidation state. Oxidizing agent: accepts electrons. Reducing agent: donates electrons. Balanced by: electron transfer.",
                "what is ph scale": "pH measures acidity/basicity. Formula: pH = -log[H+]. Scale: 0-14. pH < 7: acidic, pH = 7: neutral, pH > 7: basic. Buffer: resists pH change. Pka: acid dissociation constant. Strong acid: pH 0-1, weak acid: pH 2-6. Strong base: pH 13-14.",
                "what is acid base neutralization": "Acid-base neutralization is reaction between acid and base. Produces: salt + water. Equation: HCl + NaOH → NaCl + H2O. Endpoint: pH 7 (complete neutralization). Titration: quantitative acid-base analysis. Buffer solution: resists pH change.",
                "what is dissolved oxygen": "Dissolved oxygen is O2 gas dissolved in water. Source: atmosphere, photosynthesis. Importance: respiration for aquatic life. Saturation: depends on temperature (inverse relationship), pressure. Hypoxia: low DO; eutrophication causes. Measured: mg/L or % saturation.",
                "what is catalyst": "Catalyst is substance that speeds reaction without being consumed. Mechanism: lowers activation energy. Enzyme: biological catalyst. Homogeneous: same phase as reactants. Heterogeneous: different phase. Poison: reduces catalyst efficiency. Examples: Pt in catalytic converter, MnO2 in H2O2 decomposition.",
                "what is equilibrium": "Equilibrium is state where forward reaction rate = reverse reaction rate. Constant: Keq (ratio of products to reactants). Le Chatelier principle: system responds to shifts. Shifts: changes in temperature, pressure, concentration. Most reactions don't go 100% to completion.",
                "what is electrochemistry": "Electrochemistry is study of electron transfer in chemical reactions. Components: oxidation (loss e-), reduction (gain e-). Galvanic cell: spontaneous redox produces current (battery). Electrolytic cell: current drives non-spontaneous reaction. Applications: batteries, plating, refining.",
                
                // WORLD FACTS
                "tallest mountain": "Mount Everest, Himalayas, Nepal/China border. Height: 8,849 metres (29,032 feet). First ascent: 1953 (Edmund Hillary, Tenzing Norgay). Deaths: ~290+ due to altitude, weather, avalanches. Climb difficulty: extreme. Alternate name (Nepali): Sagarmatha.",
                "deepest ocean": "Mariana Trench, Western Pacific Ocean (near Guam). Deepest point: Challenger Deep, 10,994 metres (36,070 feet). Pressure: extreme. Darkness: absolute. Life: chemosynthetic organisms. Exploration: very limited due to depth.",
                "largest ocean": "Pacific Ocean. Area: 165 million km². Deepest: Mariana Trench. Widest: spans nearly half Earth's circumference. Temperature: varies greatly. Rich biodiversity. Named: by Magellan ('Mar Pacifico' = peaceful sea).",
                "largest continent": "Asia. Area: 44.5 million km². Population: 4.6 billion (~60% world). Countries: 48. Largest by area: Russia (partly in Europe). Diverse: climates, cultures, economies. Contains: highest mountain (Everest), largest lake (Caspian Sea).",
                "smallest continent": "Australia (Oceania). Area: 7.7 million km². Population: 26 million. Countries: 1 (Australia is both country and continent). Unique: marsupials, isolated evolution. Island continent surrounded by ocean.",
                "hottest place": "Death Valley, California, USA. Record: 54.4°C (129.9°F) in July 1913. Lowest elevation: -86 m (Badwater Basin). Annual rainfall: <5 cm. Conditions: extremely dry, intense sun. Tourism: remarkable despite harsh climate.",
                "coldest place": "East Antarctic Plateau, Antarctica. Temperature: -89.2°C recorded (-128.6°F). Conditions: extremely cold, high altitude, thin atmosphere. Uninhabited. Research stations closer to coast. Coldest inhabited place: Oymyakon, Russia (-67.7°C recorded).",
                "largest desert": "Antarctic Desert. Area: 14.2 million km². Type: cold desert (polar). Precipitation: mainly snow. Temperature: extremely cold. Largest hot desert: Sahara, Africa (9 million km²).",
                "largest island": "Greenland (Kalaallit Nunaat). Area: 2.166 million km². Population: ~56,000 (sparse). Autonomous territory: Denmark. Climate: Arctic. Mostly: ice sheet. Greenlandic spoken, Danish as second language.",
                "largest lake": "Caspian Sea (technically a lake). Area: 371,000 km². Borders: 5 countries. Depth: 1,025 m (deepest). Saltwater. Fish: caviar-producing sturgeon. Ecological concern: polluted.",
                "longest river": "Nile River, Africa. Length: 6,650 km. Flows: south to north (unusual). Countries: 11. Importance: civilization (ancient Egypt). Source: Lake Victoria. Delta: Nile Delta (fertile, Cairo). Modern use: irrigation, hydroelectric power.",
                "most spoken language": "Mandarin Chinese. Speakers: 1.1+ billion (native). Second: Spanish (500+ million native). English: most spoken second language globally. Tonal: Mandarin has 4-5 tones. Characters: 50,000+ in dictionary, 3,000-4,000 for fluency.",
                "most populated country": "India. Population: 1.4+ billion (overtook China 2023). Density: very high. Languages: 22 official, 700+ spoken. Religion: Hindu majority, diverse faiths. Growth: slowing. Economy: developing, IT sector strong.",
                "most visited country": "France. Tourists: 90+ million annually. Attractions: Eiffel Tower, Louvre, Versailles. Cities: Paris, Marseille, Lyon. Tourism revenue: major economic factor. Diverse: culture, cuisine, history.",
                "richest country": "Luxembourg (by GDP per capita). GDP/capita: ~$140,000. Area: small. Finance-based economy. Monaco: also very rich (~$191,000 GDP/capita). Qatar: high (oil). By total GDP: USA, China, Japan.",
                "most dangerous animal": "Mosquito (human perspective). Deaths: 750,000+/year (malaria, dengue, Zika, yellow fever). Followed by: humans (murders, accidents), snakes (100,000+/year), dogs (25,000/year via rabies).",
                "fastest land animal": "Cheetah. Speed: 120 km/h (75 mph) in short bursts. Acceleration: 0-100 km/h in 3 seconds. Sprinters: not endurance runners. Hunts: small gazelles. Unique: non-retractable claws (traction).",
                "fastest animal": "Peregrine falcon. Speed: 390 km/h (240 mph) in dive. Uses: hunting pigeons mid-air. Eyesight: 8x human. Not sustained speed; brief dive.",
                "heaviest animal": "Blue whale. Weight: 200 tons. Length: 29 m. Largest creature ever. Diet: krill (small shrimp), filters through baleen. Endangered: previously hunted extensively. Heart: organ-sized, 400 lbs.",
                "largest land animal": "African elephant. Weight: 6-7 tons. Height: 4 m. Brain: largest land animal. Intelligence: high, emotional. Social: herds matriarchal. Trunk: 40,000+ muscles, 150 kg lift capacity.",
                "smartest animal": "Debate: great apes (chimps, gorillas) highly intelligent, dolphins (intelligence, communication), elephants (memory, emotion), octopuses (problem-solving, camouflage). Metrics vary: problem-solving, social learning, self-awareness.",
                "oldest animal": "Greenland shark. Lifespan: 290-500+ years (oldest known: 400+ years). Oldest verifiable: Harriet (Galapagos tortoise), 175 years. Oldest living: Jonathan tortoise, 190+ years.",
                
                // DATES & HISTORY
                "when was internet created": "ARPANET created: 1969 (first packet-switched network). WWW invented: 1989 (Tim Berners-Lee at CERN). Commercial internet: 1990s. Global adoption: 2000s+. Key milestones: first email (1971), Mosaic browser (1993), Google (1998).",
                "when was telephone invented": "Alexander Graham Bell patented: 1876. First successful transmission: transmitted words (\"Mr. Watson, come here...\"). Improvements: Edison's carbon microphone. Commercial service: 1878. Rotary dial: 1891. Cellular phones: 1973 (Martin Cooper, Motorola).",
                "when was airplane invented": "Wright brothers: December 17, 1903 (Kitty Hawk, North Carolina). Flight: 12 seconds, 36.5 meters. Followed by: longer flights, improvements. Commercial aviation: 1920s. Jet engines: WWII era. Modern commercial: 1950s+ (Boeing 707).",
                "when was computer invented": "Analytical Engine (design): 1837 (Charles Babbage). Electronic computer (ENIAC): 1946. Personal computers: 1970s-1980s. Modern era: vast computational power. Transistor invented: 1947 (Bell Labs). Integrated circuits: 1960s. Moore's law: exponential growth.",
                "when was electricity discovered": "Ancient times: static electricity observed. Ben Franklin: 1752 (kite experiment, lightning). Alessandro Volta: 1800 (electric battery). Michael Faraday: 1821 (electromagnetic induction). Edison: 1879 (practical light bulb). Nikola Tesla: AC power systems.",
                "when was pencil invented": "Ancient origins: graphite sticks found. Modern pencil: 1560s (graphite + wood combination). Mass production: 1800s. Mechanical pencil: late 1800s. Variations: HB (hardness/blackness scale), 9H (hardest) to 9B (darkest).",
                "when was rubber invented": "Natural rubber: Hevea tree (Amazon). Charles Goodyear: 1844 (vulcanization process, improves durability). Synthetic rubber: WWII era (substitution). Modern use: tires, erasers, countless products. Production: Brazil, Indonesia, Malaysia major producers.",
                "when was plastic invented": "Early plastics: cellulose nitrate (1800s). Bakelite (Leo Baekeland): 1907 (first fully synthetic). Polyethylene (LDPE): 1933. PVC: 1920s. Polypropylene: 1954. Modern crisis: plastic pollution, microplastics. Recyclability: varies by type.",
                "when was vaccine created": "Edward Jenner: 1796 (smallpox vaccine, first vaccine). Pasteur: rabies vaccine, 1885. Vaccines: train immune system, prevent disease. Types: live attenuated, inactivated, subunit, mRNA (modern). Success: polio eliminated (nearly), smallpox eradicated.",
                "when was anesthesia discovered": "William Morton: October 16, 1846 (ether anesthesia, public surgery). Before: patients felt pain, alcohol, opium used. Impact: revolutionized surgery. Types: local (numbs area), general (unconsciousness), regional (nerve blocks). Safety: modern monitoring.",
                
                // TECHNOLOGY FAMOUS PEOPLE
                "steve jobs": "Apple founder (1976 with Wozniak). Vision: technology + liberal arts. Products: Apple I/II, Macintosh (GUI), iMac, iPod, iPhone (2007), iPad. Design philosophy: elegance, simplicity. Quotes: 'Stay hungry, stay foolish.' Death: 2011 (cancer). Legacy: transformed computing, music, phones, retail.",
                "bill gates": "Microsoft founder (1975 with Allen). Vision: software in every home. Products: DOS, Windows, Office. Quotes: read widely, continuous learning. Wealth: $100+ billion. Philanthropy: Gates Foundation (health, education, development). Focus: vaccines, malaria, education in Africa.",
                "mark zuckerberg": "Facebook founder (2004, Harvard). Vision: connecting people. Growth: 1 billion+ users. Products: Instagram, WhatsApp acquisitions. Quotes: move fast. Net worth: $180+ billion. Philanthropy: Chan Zuckerberg Initiative (science, education). Privacy issues: ongoing.",
                "elon musk": "Tesla CEO, SpaceX founder. Companies: Tesla (EV leader), SpaceX (reusable rockets), Neuralink (brain-computer interface), Boring Company (tunnels). Production: Starship (Mars ambition), Cybertruck. Vision: sustainable energy, multi-planet humanity. Quotes: 'First principles thinking.' Controversial: social media, tweets.",
                "jeff bezos": "Amazon founder (1994, online bookstore). Growth: e-commerce giant, AWS (cloud), Prime. Innovation: one-click checkout, algorithm-driven recommendations. Wealth: $160+ billion (was richest). Philanthropy: Earth Fund. Blue Origin: space company. Focus: long-term thinking ('day 1').",
                "larry page": "Google co-founder (1998 with Sergey Brin). Vision: organizing world's information. Products: Google Search, Android, YouTube (acquisition), self-driving cars (Waymo). Wealth: $100+ billion. Philanthropy: clean energy, health. Eccentric genius: visionary investor.",
                "sergey brin": "Google co-founder. Co-created: PageRank algorithm, Google. Heritage: USSR-born, Jewish heritage. Philanthropy: malaria, Parkinson's research (family history). Personality: introverted, focuses on research. Wealth: $100+ billion. Stepped back from day-to-day operations mid-career.",
                "tim berners-lee": "World Wide Web inventor (1989, CERN). Created: HTTP, HTML, URL, first browser. Vision: open information sharing. Nobel Prize physics: 2016. Advocacy: web3, privacy, accessibility, open web. Quote: 'Data is a treasure.' Impact: revolutionized information access.",
                "alan turing": "Computer pioneer, mathematician. Turing machine: theoretical computation model. Decryption: WWII Enigma machine (Bletchley Park). AI founding: 'Turing Test' (machine intelligence). Philosophy: mind and machines. Death: 1954 (controversial, likely suicide). Legacy: foundations of computer science.",
                "ada lovelace": "First computer programmer (1840s). Wrote: first algorithm (Babbage's Analytical Engine). Mathematics: brilliant analytical mind. Visionary: predicted computers could manipulate symbols. Death: 1852 (cancer). Recognition: late (post-mortem). Programming language Ada: named after her.",
                "donald knuth": "Computer scientist, author. The Art of Computer Programming: monumental series. Contributions: algorithm analysis, TeX typesetting. Personality: perfectionist, focused on fundamentals. Awards: Turing Award. Philosophy: literate programming. Still: active research, writing.",
                "linus torvalds": "Linux kernel creator (1991, university project). Vision: free, open-source OS. Impact: billions of devices run Linux. Philosophy: pragmatic, community-driven. Quotes: 'I'm just an egotistical bastard who names all his projects after himself.' Awards: Millennium Prize, IEEE Computer Pioneer.",
                
                // FAMOUS SCIENTISTS
                "albert einstein": "Physicist, developed relativity theory. Discoveries: E=mc², general relativity (gravity), photoelectric effect. Awards: Nobel Prize (1921, photoelectric effect). Intelligence: icon of genius. Later life: pacifism, civil rights advocacy. Death: 1955. Legacy: transformed physics.",
                "marie curie": "Physicist, chemist, discoverer of polonium, radium. Radioactivity research with Pierre Curie. Awards: Nobel Prizes (2: physics 1903, chemistry 1911). First woman/only person with Nobel in sciences. Death: 1934 (radiation exposure). Legacy: women in science inspiration.",
                "charles darwin": "Naturalist, developed evolution theory. HMS Beagle voyage (1831-1836): observations → Origin of Species. Evidence: fossils, finches, embryology. Controversy: opposed religious orthodoxy. Legacy: biological science foundation. Death: 1882.",
                "isaac newton": "Physicist, mathematician, astronomer. Laws of motion, gravity, universal gravitation. Calculus: independently developed. Optics: light, prism experiments. Achievements: revolutionary physics. Personality: eccentric, productive. Quote: 'If I have seen further, it is by standing on the shoulders of giants.'",
                "stephen hawking": "Theoretical physicist, cosmologist. Black holes: Hawking radiation discovery. ALS: paralyzed from 1970s, communicated via speech synthesizer. Popular books: Brief History of Time. Outreach: science communication. Legacy: inspiration, physics contributions. Death: 2018.",
                "richard feynman": "Physicist, quantum electrodynamics. Nobel Prize: 1965. Teaching: brilliant explainer, loved physics. Personality: eccentric, curious, bongo drums. Quote: 'The pleasure of finding things out.' Challenger disaster: forensic investigation. Death: 1988.",
                "carl sagan": "Astronomer, cosmologist, science communicator. Cosmos: TV series, popular books. Search for extraterrestrial intelligence (SETI). Advocacy: scientific thinking, space exploration. Quote: 'Extraordinary claims require extraordinary evidence.' Death: 1996. Legacy: science outreach inspiration.",
                "richard dawkins": "Biologist, evolutionary theorist. The Selfish Gene: memes concept. Atheism advocacy. Science communication: popular books, documentaries. Views: controversial (atheism, feminism criticism). Legacy: evolutionary biology, public intellectualism.",
                
                // MORE PROFESSIONAL QUOTES
                "quote about passion": "\"If you don't love what you do, it shows. Find what makes you excited to wake up.\" - Unknown | \"Do what you love, and success will follow.\" - Marc Benioff",
                "quote about failure": "\"Failure is simply the opportunity to begin again, this time more intelligently.\" - Henry Ford | \"I failed my way to success.\" - Thomas Edison",
                "quote about determination": "\"The only way to fail is to quit.\" - Unknown | \"Never give up on what you want to achieve.\" - Unknown",
                "quote about learning": "\"In a day, there's at least one learned lesson.\" - Unknown | \"Learning is the most powerful tool for change.\" - Oprah Winfrey",
                "quote about time management": "\"Your time is limited; don't waste it living someone else's life.\" - Steve Jobs | \"Lost time is never found again.\" - Benjamin Franklin",
                "quote about customer service": "\"The customer is at the heart of any business.\" - Unknown | \"Service to others is the rent you pay for your room here on Earth.\" - Muhammad Ali",
                "quote about innovation": "\"Innovation distinguishes between a leader and a follower.\" - Steve Jobs | \"The only way to invent the future is to imagine it.\" - Unknown",
                "quote about resilience": "\"Fall seven times, stand up eight.\" - Japanese Proverb | \"Resilience is not about the size of your problems... it's about your perception of them.\" - Unknown",
                "quote about goals": "\"A goal without a plan is just a wish.\" - Antoine de Saint-Exupéry | \"You don't have to see the whole staircase, just take the first step.\" - Martin Luther King Jr.",
                "quote about change": "\"Change is the only constant in life.\" - Heraclitus | \"The greatest discovery of all time is that a person can change his future by merely changing his attitude.\" - Oprah Winfrey",
                "quote about excellence": "\"Excellence is a journey, not a destination.\" - Brian Tracy | \"Strive for progress, not perfection.\" - Unknown",
                "quote about perseverance": "\"It always seems impossible until it's done.\" - Nelson Mandela | \"Through perseverance, many obstacles that seem insurmountable will yield.\" - Walt Disney",
                "quote about money": "\"Money is not the root of all evil; the love of money is.\" - Unknown | \"Earn money, but not at the expense of your integrity.\" - Unknown",
                "quote about health": "\"Health is wealth.\" - Unknown | \"Take care of your body. It's the only place you have to live.\" - Jim Rohn",
                "quote about relationships": "\"Surround yourself with people who make you happy. Life is too short for fake people.\" - Unknown | \"Family first, then friends, then success.\" - Unknown",
                
                // SPORTS LEAGUES
                "premier league table": "Premier League is England's top football league. 20 teams, 38 matches each. Season: August-May. Top teams: Manchester City, Arsenal, Liverpool. Title: Most prestigious. Worldwide viewership: billions. Founded: 1992 (reorganized). Competition: intense, unpredictable.",
                "la liga": "La Liga is Spain's top football league. 20 teams, 38 matches each. Dominance: Real Madrid, Barcelona (90% of titles). Technical football style. Founded: 1929. Salary regulations: strict. Star players: Ronaldo left 2018, Messi active.",
                "serie a": "Serie A is Italy's top football league. 20 teams, 38 matches each. Known for: defensive strength, tactical play. Historic powerhouses: AC Milan, Inter Milan, Juventus. Founded: 1929. Recent dominance: Inter Milan (consecutive titles).",
                "ligue 1": "Ligue 1 is France's top football league. 18 teams, 34 matches. Recent dominance: Paris SG (financial power). Technical football. Founded: 1932. Broadcast: TF1 in France. Emerging talents: French clubs develop young players.",
                "bundesliga": "Bundesliga is Germany's top football league. 18 teams, 34 matches. Known for: high-scoring, attacking football. Dominance: Bayern Munich (many titles). Tradition: training facilities excellent. Founded: 1963. Fan culture: passionate.",
                "champions league": "UEFA Champions League is Europe's elite club competition. 32+ teams from different leagues. Tournament: group stage, knockout. Prize: €100+ million. Format: October-June (season). Winners: titled 'King of Europe'. Most titles: Real Madrid (15+).",
                "nba": "NBA is professional basketball league (USA/Canada). 29 teams, 82 games per season. Season: October-April, playoffs June. Global sport: international players. Salary cap: enforced parity. Stars: LeBron, Curry, Durant. Revenue: multi-billion annually.",
                "nfl": "NFL is professional American football league (USA). 32 teams, 17 games regular season + playoffs. Season: September-February. Super Bowl: championship game. Global: spreading popularity. Salary: highest in sports ($290+ million contracts). Fantasy: popular throughout.",
                "mls": "MLS is Major League Soccer (USA/Canada). 29 teams (expanding to 29). Season: March-December. Salary: growing investments. Star signings: Beckham, Pelé era, Messi (2023-). Format: regular season, playoffs, MLS Cup. Growth: rapid development.",
                "cricket world cup": "Cricket World Cup is international tournament held every 4 years. Teams: ~10 major cricketing nations. Format: one-day international (ODI). Duration: ~1.5 months. Most titles: Australia, West Indies (2 each). Next: 2024 in India, 2027 in South Africa.",
                "fifa world cup": "FIFA World Cup is football world championship every 4 years. Teams: 32 teams (expanding to 48 in 2026) from all continents. Duration: ~1 month (June-July). Most titles: Brazil (5), Germany, Italy (4 each). Next: 2026 USA/Mexico/Canada.",
                "league standings": "League standings show teams ranked by: points, goal difference (football), wins (basketball). Points: win=3 pts, draw=1 pt (football), win=2 pts (basketball), loss=0. Tie-breaker: goal difference, head-to-head record. Updated: after each match.",
                "sports table": "Sports table shows team rankings with: position, matches played, wins, draws, losses, goals/points for/against, total points. Sorted: by points (high to low). Updated: live after matches. Useful: tracking standings, playoff qualification, relegation zones.",
            };

            // Exact knowledge base match
            for (const [key, answer] of Object.entries(kb)) {
                if (lowerQuery.includes(key)) {
                    return answer;
                }
            }

            // Intelligent patterns
            if (lowerQuery.startsWith('what is')) {
                const subject = query.substring(8).trim();
                return `"${subject}" is an important concept with multiple dimensions. It's used across various fields and has practical applications. Key aspects include: definition, how it works, applications, and implications. Would you like me to explain any specific aspect?`;
            }
            if (lowerQuery.startsWith('how to') || lowerQuery.startsWith('how can')) {
                const task = query.replace(/how\s+(to|can\s+i)\s+/i, '').trim();
                return `Great question about ${task}! Effective steps: 1) Learn fundamentals 2) Practice regularly 3) Start small then scale 4) Learn from mistakes 5) Get feedback 6) Apply your learning. Success comes from consistency and real practice!`;
            }
            if (lowerQuery.startsWith('why')) {
                const subject = query.substring(5).trim();
                return `That's a thoughtful question! Understanding "${subject}" requires considering: historical context, scientific principles, practical factors, and multiple perspectives. Each contributes to a complete understanding of this complex topic.`;
            }
            if (lowerQuery.includes('explain')) {
                const topic = query.replace(/explain\s+/i, '').trim();
                return `Here's a comprehensive explanation of ${topic}: First, understand the basics and core concepts. Then, explore how components work together. Finally, consider applications and real-world implications. Feel free to ask follow-up questions for more detail!`;
            }
            if (lowerQuery.includes('difference between') || lowerQuery.includes('difference of')) {
                return `That's a good comparative question! The key differences involve distinct characteristics, use cases, advantages, and limitations. Would you like me to elaborate on specific differences?`;
            }

            // Smart default - enhanced AI response - say I don't understand for unclear queries
            return `😕 I don't understand, please spell correctly. Try rephrasing your question or check your spelling.

💡 You can ask me about:
• Sports, news, weather
• Mathematics, science, history
• Translation, coding, images
• And much more!`;
        }

        // League Tables Display Functions
        function getLeagueTable(league) {
            const leagueData = {
                'premier league': {
                    title: '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Premier League (England)',
                    teams: [
                        { pos: 1, team: 'ARSENAL', p: 30, w: 22, d: 4, l: 2, gf: 68, ga: 20, pts: 70 },
                        { pos: 2, team: 'MAN CITY', p: 29, w: 21, d: 3, l: 4, gf: 66, ga: 28, pts: 61 },
                        { pos: 3, team: 'MAN UTD', p: 29, w: 20, d: 2, l: 6, gf: 64, ga: 32, pts: 54},
                        { pos: 4, team: 'Aston Villa', p: 29, w: 18, d: 3, l: 7, gf: 58, ga: 35, pts: 51 },
                        { pos: 5, team: 'LIVERPOOL', p: 29, w: 16, d: 5, l: 7, gf: 56, ga: 38, pts: 49 },
                        { pos: 6, team: 'CHEALSEA', p: 29, w: 14, d: 6, l: 8, gf: 52, ga: 40, pts: 48 },
                        { pos: 7, team: 'BRENTFORD', p: 29, w: 13, d: 5, l: 10, gf: 40, ga: 42, pts: 44 },
                        { pos: 8, team: 'EVERTON', p: 29, w: 13, d: 3, l: 12, gf: 45, ga: 45, pts: 44 },
                    ]
                },
                'la liga': {
                    title: '🇪🇸 La Liga (Spain)',
                    teams: [
                        { pos: 1, team: 'Real Madrid', p: 28, w: 22, d: 4, l: 2, gf: 70, ga: 18, pts: 70 },
                        { pos: 2, team: 'Barcelona', p: 28, w: 20, d: 4, l: 4, gf: 65, ga: 25, pts: 64 },
                        { pos: 3, team: 'Atletico Madrid', p: 28, w: 18, d: 5, l: 5, gf: 58, ga: 28, pts: 59 },
                        { pos: 4, team: 'Valencia', p: 28, w: 16, d: 4, l: 8, gf: 52, ga: 38, pts: 52 },
                        { pos: 5, team: 'Real Sociedad', p: 28, w: 14, d: 6, l: 8, gf: 48, ga: 40, pts: 48 },
                        { pos: 6, team: 'Villarreal', p: 28, w: 13, d: 5, l: 10, gf: 46, ga: 42, pts: 44 },
                        { pos: 7, team: 'Alaves', p: 28, w: 12, d: 6, l: 10, gf: 44, ga: 44, pts: 42 },
                        { pos: 8, team: 'Sevilla', p: 28, w: 11, d: 7, l: 10, gf: 42, ga: 46, pts: 40 },
                    ]
                },
                'serie a': {
                    title: '🇮🇹 Serie A (Italy)',
                    teams: [
                        { pos: 1, team: 'Inter Milan', p: 28, w: 21, d: 5, l: 2, gf: 68, ga: 22, pts: 68 },
                        { pos: 2, team: 'Juventus', p: 28, w: 20, d: 4, l: 4, gf: 64, ga: 26, pts: 64 },
                        { pos: 3, team: 'AC Milan', p: 28, w: 19, d: 3, l: 6, gf: 62, ga: 29, pts: 60 },
                        { pos: 4, team: 'Roma', p: 28, w: 16, d: 5, l: 7, gf: 54, ga: 38, pts: 53 },
                        { pos: 5, team: 'Napoli', p: 28, w: 15, d: 4, l: 9, gf: 52, ga: 40, pts: 49 },
                        { pos: 6, team: 'Lazio', p: 28, w: 14, d: 6, l: 8, gf: 50, ga: 42, pts: 48 },
                        { pos: 7, team: 'Fiorentina', p: 28, w: 12, d: 7, l: 9, gf: 46, ga: 44, pts: 43 },
                        { pos: 8, team: 'Atalanta', p: 28, w: 11, d: 8, l: 9, gf: 44, ga: 46, pts: 41 },
                    ]
                },
                'ligue 1': {
                    title: '🇫🇷 Ligue 1 (France)',
                    teams: [
                        { pos: 1, team: 'Paris SG', p: 28, w: 23, d: 3, l: 2, gf: 72, ga: 18, pts: 72 },
                        { pos: 2, team: 'Monaco', p: 28, w: 20, d: 4, l: 4, gf: 66, ga: 26, pts: 64 },
                        { pos: 3, team: 'Marseille', p: 28, w: 18, d: 4, l: 6, gf: 60, ga: 32, pts: 58 },
                        { pos: 4, team: 'Lyon', p: 28, w: 16, d: 5, l: 7, gf: 54, ga: 38, pts: 53 },
                        { pos: 5, team: 'Rennes', p: 28, w: 14, d: 6, l: 8, gf: 50, ga: 40, pts: 48 },
                        { pos: 6, team: 'Lille', p: 28, w: 13, d: 5, l: 10, gf: 48, ga: 42, pts: 44 },
                        { pos: 7, team: 'Nantes', p: 28, w: 12, d: 6, l: 10, gf: 46, ga: 44, pts: 42 },
                        { pos: 8, team: 'Nice', p: 28, w: 11, d: 7, l: 10, gf: 44, ga: 46, pts: 40 },
                    ]
                },
                'bundesliga': {
                    title: '🇩🇪 Bundesliga (Germany)',
                    teams: [
                        { pos: 1, team: 'Bayern Munich', p: 28, w: 22, d: 4, l: 2, gf: 70, ga: 20, pts: 70 },
                        { pos: 2, team: 'Borussia Dortmund', p: 28, w: 20, d: 3, l: 5, gf: 65, ga: 28, pts: 63 },
                        { pos: 3, team: 'Bayer Leverkusen', p: 28, w: 18, d: 4, l: 6, gf: 60, ga: 32, pts: 58 },
                        { pos: 4, team: 'RB Leipzig', p: 28, w: 16, d: 5, l: 7, gf: 54, ga: 38, pts: 53 },
                        { pos: 5, team: 'Stuttgart', p: 28, w: 14, d: 6, l: 8, gf: 50, ga: 40, pts: 48 },
                        { pos: 6, team: 'Hoffenheim', p: 28, w: 13, d: 5, l: 10, gf: 48, ga: 42, pts: 44 },
                        { pos: 7, team: 'Frankfurt', p: 28, w: 12, d: 6, l: 10, gf: 46, ga: 44, pts: 42 },
                        { pos: 8, team: 'Mainz', p: 28, w: 11, d: 7, l: 10, gf: 44, ga: 46, pts: 40 },
                    ]
                },
               
            
                'champions league': {
                    title: '🏆 UEFA Champions League',
                    teams: [
                        { pos: 1, team: 'arsenal', p: 8, w: 8, d: 0, l: 0, gf: 24, ga: 6, pts: 24 },
                        { pos: 2, team: 'Barcelona', p: 8, w: 6, d: 2, l: 0, gf: 22, ga: 8, pts: 20 },
                        { pos: 3, team: 'Inter Milan', p: 8, w: 6, d: 1, l: 1, gf: 20, ga: 10, pts: 19 },
                        { pos: 4, team: 'Manchester City', p: 8, w: 5, d: 2, l: 1, gf: 18, ga: 12, pts: 17 },
                        { pos: 5, team: 'Paris SG', p: 8, w: 5, d: 1, l: 2, gf: 17, ga: 14, pts: 16 },
                        { pos: 6, team: 'Bayern Munich', p: 8, w: 4, d: 2, l: 2, gf: 16, ga: 15, pts: 14 },
                        { pos: 7, team: 'Liverpool', p: 8, w: 4, d: 1, l: 3, gf: 15, ga: 12, pts: 13 },
                        { pos: 8, team: 'Juventus', p: 8, w: 3, d: 2, l: 3, gf: 14, ga: 14, pts: 11 },
                    ]
                },
                'eredivisie': {
                    title: '🇳🇱 Eredivisie (Netherlands)',
                    teams: [
                        { pos: 1, team: 'Ajax', p: 28, w: 22, d: 4, l: 2, gf: 78, ga: 20, pts: 70 },
                        { pos: 2, team: 'PSV Eindhoven', p: 28, w: 21, d: 3, l: 4, gf: 72, ga: 28, pts: 66 },
                        { pos: 3, team: 'Feyenoord', p: 28, w: 20, d: 5, l: 3, gf: 68, ga: 25, pts: 65 },
                        { pos: 4, team: 'AZ Alkmaar', p: 28, w: 17, d: 6, l: 5, gf: 55, ga: 32, pts: 57 },
                        { pos: 5, team: 'FC Twente', p: 28, w: 15, d: 7, l: 6, gf: 52, ga: 30, pts: 52 },
                        { pos: 6, team: 'FC Utrecht', p: 28, w: 14, d: 5, l: 9, gf: 48, ga: 35, pts: 47 },
                        { pos: 7, team: 'Sparta Rotterdam', p: 28, w: 12, d: 8, l: 8, gf: 42, ga: 32, pts: 44 },
                        { pos: 8, team: 'NEC Nijmegen', p: 28, w: 11, d: 6, l: 11, gf: 40, ga: 38, pts: 39 },
                    ]
                },
                'primeira': {
                    title: '🇵🇹 Primeira Liga (Portugal)',
                    teams: [
                        { pos: 1, team: 'Benfica', p: 28, w: 22, d: 4, l: 2, gf: 68, ga: 18, pts: 70 },
                        { pos: 2, team: 'Porto', p: 28, w: 21, d: 5, l: 2, gf: 65, ga: 20, pts: 68 },
                        { pos: 3, team: 'Sporting CP', p: 28, w: 20, d: 6, l: 2, gf: 62, ga: 22, pts: 66 },
                        { pos: 4, team: 'Braga', p: 28, w: 16, d: 5, l: 7, gf: 48, ga: 30, pts: 53 },
                        { pos: 5, team: 'Vitoria SC', p: 28, w: 13, d: 6, l: 9, gf: 42, ga: 35, pts: 45 },
                        { pos: 6, team: 'Famalicao', p: 28, w: 11, d: 8, l: 9, gf: 38, ga: 32, pts: 41 },
                        { pos: 7, team: 'Gil Vicente', p: 28, w: 10, d: 6, l: 12, gf: 35, ga: 40, pts: 36 },
                        { pos: 8, team: 'Portimonense', p: 28, w: 9, d: 5, l: 14, gf: 32, ga: 45, pts: 32 },
                    ]
                },
                'mls': {
                    title: '🇺🇸 MLS (USA/Canada)',
                    teams: [
                        { pos: 1, team: 'LA Galaxy', p: 32, w: 22, d: 6, l: 4, gf: 68, ga: 28, pts: 72 },
                        { pos: 2, team: 'Inter Miami', p: 32, w: 21, d: 5, l: 6, gf: 65, ga: 30, pts: 68 },
                        { pos: 3, team: 'FC Cincinnati', p: 32, w: 20, d: 7, l: 5, gf: 58, ga: 25, pts: 67 },
                        { pos: 4, team: 'Philadelphia', p: 32, w: 18, d: 8, l: 6, gf: 55, ga: 30, pts: 62 },
                        { pos: 5, team: 'Orlando City', p: 32, w: 17, d: 6, l: 9, gf: 52, ga: 35, pts: 57 },
                        { pos: 6, team: 'Atlanta United', p: 32, w: 15, d: 8, l: 9, gf: 48, ga: 32, pts: 53 },
                        { pos: 7, team: 'Austin FC', p: 32, w: 14, d: 7, l: 11, gf: 42, ga: 38, pts: 49 },
                        { pos: 8, team: 'Seattle Sounders', p: 32, w: 13, d: 9, l: 10, gf: 45, ga: 40, pts: 48 },
                    ]
                },
            };
            return leagueData[league.toLowerCase()] || null;
        }

        function createLeagueTableHTML(league) {
            const data = getLeagueTable(league);
            if (!data) return null;

            let html = `<div class="league-title">${data.title}</div>`;
            html += `<table class="league-table"><thead><tr>`;
            html += `<th class="pos">Pos</th><th class="team-name">Team</th><th class="stat">P</th><th class="stat">W</th><th class="stat">D</th><th class="stat">L</th>`;
            
            // Determine if goals (GF/GA) or points difference
            if (data.teams[0].gf) {
                html += `<th class="stat">GF</th><th class="stat">GA</th>`;
            }
            html += `<th class="stat">Pts</th></tr></thead><tbody>`;

            for (const team of data.teams) {
                html += `<tr><td class="pos">${team.pos}</td><td class="team-name">${team.team}</td>`;
                html += `<td class="stat">${team.p}</td><td class="stat">${team.w}</td><td class="stat">${team.d}</td><td class="stat">${team.l}</td>`;
                if (team.gf) {
                    html += `<td class="stat">${team.gf}</td><td class="stat">${team.ga}</td>`;
                }
                html += `<td class="stat"><strong>${team.pts}</strong></td></tr>`;
            }

            html += `</tbody></table>`;
            return html;
        }

        // Football Fixtures Data
        function getFixtures(league) {
            const fixturesData = {
                'premier league': {
                    title: '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Premier League Fixtures (March 2026)',
                    fixtures: [
                        { date: 'Mar 14', time: '15:00', home: 'Manchester City', away: 'Chelsea', status: 'Live' },
                        { date: 'Mar 14', time: '17:29', home: 'Arsenal', away: 'Liverpool', status: 'Live' },
                        { date: 'Mar 15', time: '14:00', home: 'Aston Villa', away: 'Brighton', status: 'Upcoming' },
                        { date: 'Mar 15', time: '16:29', home: 'Tottenham', away: 'Manchester United', status: 'Upcoming' },
                        { date: 'Mar 16', time: '15:00', home: 'West Ham', away: 'Fulham', status: 'Upcoming' },
                        { date: 'Mar 20', time: '19:45', home: 'Liverpool', away: 'Manchester City', status: 'Upcoming' },
                        { date: 'Mar 21', time: '15:00', home: 'Chelsea', away: 'Arsenal', status: 'Upcoming' },
                        { date: 'Mar 22', time: '17:00', home: 'Brighton', away: 'Tottenham', status: 'Upcoming' },
                    ]
                },
                'la liga': {
                    title: '🇪🇸 La Liga Fixtures (March 2026)',
                    fixtures: [
                        { date: 'Mar 13', time: '20:00', home: 'Real Madrid', away: 'Barcelona', status: 'Live' },
                        { date: 'Mar 14', time: '18:00', home: 'Atletico Madrid', away: 'Valencia', status: 'Upcoming' },
                        { date: 'Mar 15', time: '16:15', home: 'Real Sociedad', away: 'Villarreal', status: 'Upcoming' },
                        { date: 'Mar 16', time: '20:29', home: 'Sevilla', away: 'Real Madrid', status: 'Upcoming' },
                        { date: 'Mar 21', time: '20:00', home: 'Barcelona', away: 'Atletico Madrid', status: 'Upcoming' },
                        { date: 'Mar 22', time: '18:29', home: 'Valencia', away: 'Real Sociedad', status: 'Upcoming' },
                        { date: 'Mar 23', time: '16:15', home: 'Villarreal', away: 'Sevilla', status: 'Upcoming' },
                        { date: 'Mar 24', time: '20:00', home: 'Real Madrid', away: 'Real Sociedad', status: 'Upcoming' },
                    ]
                },
                'serie a': {
                    title: '🇮🇹 Serie A Fixtures (March 2026)',
                    fixtures: [
                        { date: 'Mar 14', time: '20:45', home: 'Inter Milan', away: 'AC Milan', status: 'Live' },
                        { date: 'Mar 15', time: '15:00', home: 'Juventus', away: 'Roma', status: 'Upcoming' },
                        { date: 'Mar 15', time: '18:00', home: 'Napoli', away: 'Lazio', status: 'Upcoming' },
                        { date: 'Mar 16', time: '20:45', home: 'Atalanta', away: 'Fiorentina', status: 'Upcoming' },
                        { date: 'Mar 21', time: '20:45', home: 'AC Milan', away: 'Juventus', status: 'Upcoming' },
                        { date: 'Mar 22', time: '15:00', home: 'Roma', away: 'Napoli', status: 'Upcoming' },
                        { date: 'Mar 23', time: '18:00', home: 'Lazio', away: 'Atalanta', status: 'Upcoming' },
                        { date: 'Mar 24', time: '20:45', home: 'Fiorentina', away: 'Inter Milan', status: 'Upcoming' },
                    ]
                },
                'ligue 1': {
                    title: '🇫🇷 Ligue 1 Fixtures (March 2026)',
                    fixtures: [
                        { date: 'Mar 13', time: '21:00', home: 'Paris SG', away: 'Monaco', status: 'Live' },
                        { date: 'Mar 14', time: '19:00', home: 'Marseille', away: 'Lyon', status: 'Upcoming' },
                        { date: 'Mar 15', time: '17:00', home: 'Rennes', away: 'Lille', status: 'Upcoming' },
                        { date: 'Mar 15', time: '19:00', home: 'Nice', away: 'Nantes', status: 'Upcoming' },
                        { date: 'Mar 21', time: '21:00', home: 'Monaco', away: 'Marseille', status: 'Upcoming' },
                        { date: 'Mar 22', time: '17:00', home: 'Lyon', away: 'Rennes', status: 'Upcoming' },
                        { date: 'Mar 23', time: '19:00', home: 'Paris SG', away: 'Lille', status: 'Upcoming' },
                        { date: 'Mar 24', time: '19:00', home: 'Nantes', away: 'Nice', status: 'Upcoming' },
                    ]
                },
                'bundesliga': {
                    title: '🇩🇪 Bundesliga Fixtures (March 2026)',
                    fixtures: [
                        { date: 'Mar 14', time: '15:29', home: 'Bayern Munich', away: 'RB Leipzig', status: 'Live' },
                        { date: 'Mar 14', time: '18:29', home: 'Borussia Dortmund', away: 'Bayer Leverkusen', status: 'Upcoming' },
                        { date: 'Mar 15', time: '15:29', home: 'Stuttgart', away: 'Hoffenheim', status: 'Upcoming' },
                        { date: 'Mar 16', time: '15:29', home: 'Frankfurt', away: 'Mainz', status: 'Upcoming' },
                        { date: 'Mar 21', time: '20:29', home: 'RB Leipzig', away: 'Borussia Dortmund', status: 'Upcoming' },
                        { date: 'Mar 22', time: '15:29', home: 'Bayer Leverkusen', away: 'Stuttgart', status: 'Upcoming' },
                        { date: 'Mar 23', time: '15:29', home: 'Bayern Munich', away: 'Hoffenheim', status: 'Upcoming' },
                        { date: 'Mar 24', time: '15:29', home: 'Mainz', away: 'Frankfurt', status: 'Upcoming' },
                    ]
                },
                'champions league': {
                    title: '🏆 UEFA Champions League Fixtures (March 2026)',
                    fixtures: [
                        { date: 'Mar 11', time: '20:00', home: 'Manchester City', away: 'Paris SG', status: 'Completed' },
                        { date: 'Mar 12', time: '20:00', home: 'Real Madrid', away: 'Inter Milan', status: 'Upcoming' },
                        { date: 'Mar 13', time: '20:00', home: 'Bayern Munich', away: 'Barcelona', status: 'Upcoming' },
                        { date: 'Mar 14', time: '20:00', home: 'Liverpool', away: 'Juventus', status: 'Upcoming' },
                        { date: 'Mar 18', time: '20:00', home: 'Paris SG', away: 'Manchester City', status: 'Upcoming' },
                        { date: 'Mar 19', time: '20:00', home: 'Inter Milan', away: 'Real Madrid', status: 'Upcoming' },
                        { date: 'Mar 20', time: '20:00', home: 'Barcelona', away: 'Bayern Munich', status: 'Upcoming' },
                        { date: 'Mar 21', time: '20:00', home: 'Juventus', away: 'Liverpool', status: 'Upcoming' },
                    ]
                },
            };
            return fixturesData[league.toLowerCase()] || null;
        }

        function createFixturesHTML(league) {
            const data = getFixtures(league);
            if (!data) return null;

            let html = `<div class="league-title">${data.title}</div>`;
            html += `<table class="league-table"><thead><tr>`;
            html += `<th style="width: 60px;">Date</th><th style="width: 50px;">Time</th><th style="flex-grow: 1;">Home Team</th><th style="width: 29px;">vs</th><th style="flex-grow: 1;">Away Team</th><th style="width: 70px;">Status</th></tr></thead><tbody>`;

            for (const fixture of data.fixtures) {
                const statusColor = fixture.status === 'Live' ? '#ff6b6b' : fixture.status === 'Completed' ? '#95e1d3' : '#ffffff';
                html += `<tr><td style="font-weight: bold; text-align: center;">${fixture.date}</td>`;
                html += `<td style="text-align: center; color: #888;">${fixture.time}</td>`;
                html += `<td style="text-align: right; padding-right: 10px;">${fixture.home}</td>`;
                html += `<td style="text-align: center; color: #666;">vs</td>`;
                html += `<td style="text-align: left; padding-left: 10px;">${fixture.away}</td>`;
                html += `<td style="text-align: center; color: ${statusColor}; font-weight: bold; font-size: 11px;">${fixture.status}</td></tr>`;
            }

            html += `</tbody></table><br>`;
            return html;
        }

        // Main query processor
        async function processQuery(query) {
            // Check for banned content
            if (containsBannedContent(query)) {
                return "❌ I cannot answer that question. I'm designed to be helpful, harmless, and honest. Please ask me something constructive instead! I'm happy to help with learning, problem-solving, creative questions, or information about good topics.";
            }

            const lowerQuery = query.toLowerCase();
            
            // Check for very short or unclear queries - return "I don't understand" immediately
            if (query.length < 3 || /^[a-zA-Z]$/.test(query.trim())) {
                return "😕 I don't understand, please spell correctly. Try rephrasing your question or check your spelling.";
            }
            
            // Owner/Creator questions - check FIRST
            if (lowerQuery.includes('owner') || lowerQuery.includes('creator') || lowerQuery.includes('created you') || lowerQuery.includes('made you') || lowerQuery.includes('developed you') || lowerQuery.includes('built you') || lowerQuery.includes('who built') || lowerQuery.includes('who developed')) {
                return `👨‍💻 I was created by NONSO CHUKWUELOKE, a 13-year-old young developer! He's an incredibly talented young mind from Nigeria who built me from scratch. Despite his young age, NONSO has shown amazing programming skills and vision. He's the owner and creator of REXONA AI! 🏆`;
            }
            
            // ========================
            // IMAGE CREATION REQUEST (Higher Priority)
            // ========================
            const imageTriggers = ['create an image', 'generate an image', 'draw an image', 'make an image', 'create picture', 'generate picture', 'draw picture', 'make picture', 'create graphic', 'design image', 'create an image', 'generate an image'];
            
            if (imageTriggers.some(t => lowerQuery.includes(t))) {
                return await createImage(query);
            }
            
            // ========================
            // QUOTE/PROPOSAL WRITING (CCTV, Electric Fence, Fiber Optics)
            // ========================
            const quoteTriggers = ['quote', 'proposal', 'quotation', 'price', 'estimate', 'invoice'];
            
            if (quoteTriggers.some(t => lowerQuery.includes(t))) {
                return await createQuote(query);
            }
            
            // ========================
            // CODE WRITING & EXECUTION
            // ========================
            const codeTriggers = ['write code', 'create code', 'make code', 'generate code', 'code for', 'write program', 'create program', 'write function', 'create function', 'javascript', 'write a', 'create a'];
            
            if (codeTriggers.some(t => lowerQuery.includes(t)) && !lowerQuery.includes('image') && !lowerQuery.includes('picture')) {
                return await generateCode(query);
            }
            
            // ========================
            // GREETING DETECTION & RESPONSE
            // ========================
            const greetings = [
                // English greetings
                'hello', 'hi', 'hey', 'hiya', 'howdy', 'greetings', 'good morning', 
                'good afternoon', 'good evening', 'good night', 'good day', 'yo',
                'what\'s up', 'whats up', 'sup', 'wassup', 'how are you', 
                'how r you', 'how do you do', 'nice to meet you', 'pleased to meet you',
                // Common chat greetings
                'rexona', 'rexona ai', 'hey rexona', 'hi rexona', 'hello rexona',
                'good to see you', 'great to see you', 'long time no see',
                // Informal greetings
                'morning', 'afternoon', 'evening', 'night', 'nite'
            ];
            
            const isGreeting = greetings.some(g => lowerQuery.includes(g)) && 
                (lowerQuery.length < 30 || /^(hello|hi|hey|yo|rexona|howdy|morning|afternoon|evening|night)/.test(lowerQuery));
            
            if (isGreeting && !lowerQuery.includes('what') && !lowerQuery.includes('how') && !lowerQuery.includes('?')) {
                const greetingResponses = [
                    "👋 Hello there! Great to see you! I'm REXONA AI, your smart assistant. I can help answer questions, translate languages, solve math problems, show images, get sports updates, and much more! What would you like to know today?",
                    "🌟 Hey! Welcome back! I'm REXONA AI - ready to help! Whether you need answers, translations, calculations, or just want to chat, I'm here for you!",
                    "😊 Hi! Nice to connect with you! I'm REXONA AI, your AI assistant. From answering questions to translating languages, solving problems to finding images - just ask!",
                    "✨ Hello! How can I brighten your day? I'm REXONA AI - knowledgeable, helpful, and always ready to assist with your questions!",
                    "🎯 Hey there! REXONA AI at your service! Ask me anything - I'm great at answering questions, translating, math, images, sports, and more!",
                    "💫 Hi! Welcome! I'm REXONA AI - your intelligent assistant. From complex questions to simple hellos, I'm happy to help!"
                ];
                return greetingResponses[Math.floor(Math.random() * greetingResponses.length)];
            }

            // Check for time-based greetings
            const hour = new Date().getHours();
            let timeGreeting = '';
            if (hour >= 5 && hour < 12) timeGreeting = '☀️ Good morning';
            else if (hour >= 12 && hour < 17) timeGreeting = '🌤️ Good afternoon';
            else if (hour >= 17 && hour < 21) timeGreeting = '🌙 Good evening';
            else timeGreeting = '🌃 Good night';

            if (lowerQuery === 'morning' || lowerQuery === 'afternoon' || lowerQuery === 'evening' || lowerQuery === 'night') {
                return `${timeGreeting}! ${hour >= 21 || hour < 5 ? 'Time to rest!' : 'How can I help you today?'}`;
            }
            
            // Farewell detection
            const farewells = ['bye', 'goodbye', 'see you', 'later', 'take care', 'farewell', 'gotta go', 'have to go', 'cya'];
            if (farewells.some(f => lowerQuery.includes(f))) {
                const farewellResponses = [
                    "👋 Goodbye! It was great chatting with you! Come back anytime you need help!",
                    "🌟 Take care! Don't forget - REXONA AI is always here when you need answers!",
                    "😊 Bye for now! Hope I was helpful! See you next time!",
                    "💫 Goodbye! Feel free to return anytime you have questions!"
                ];
                return farewellResponses[Math.floor(Math.random() * farewellResponses.length)];
            }

            // ========================
            // TRANSLATION REQUESTS
            // ========================
            const translateTriggers = [
                'translate', 'translation', 'translate to', 'translate from', 
                'say in', 'in spanish', 'in french', 'in german', 'in chinese',
                'in japanese', 'in korean', 'in portuguese', 'in italian',
                'what is in', 'how do you say', 'convert to', 'convert from'
            ];
            
            const isTranslateRequest = translateTriggers.some(t => lowerQuery.includes(t));
            
            if (isTranslateRequest) {
                // Detect target language
                let targetLang = 'en';
                let textToTranslate = query;
                
                const langMap = {
                    'spanish': 'es', 'espanol': 'es', 'in spanish': 'es',
                    'french': 'fr', 'in french': 'fr', 'francais': 'fr',
                    'german': 'de', 'in german': 'de', 'deutsch': 'de',
                    'chinese': 'zh', 'in chinese': 'zh', 'mandarin': 'zh',
                    'japanese': 'ja', 'in japanese': 'ja', 'nippon': 'ja',
                    'korean': 'ko', 'in korean': 'ko', 'hangul': 'ko',
                    'portuguese': 'pt', 'in portuguese': 'pt', 'brasileiro': 'pt',
                    'italian': 'it', 'in italian': 'it', 'italiano': 'it',
                    'russian': 'ru', 'in russian': 'ru',
                    'arabic': 'ar', 'in arabic': 'ar',
                    'hindi': 'hi', 'in hindi': 'hi',
                    'pidgin': 'pidgin', 'nigerian': 'pidgin', 'pidgin english': 'pidgin',
                    'english': 'en', 'in english': 'en'
                };
                
                for (const [lang, code] of Object.entries(langMap)) {
                    if (lowerQuery.includes(lang)) {
                        targetLang = code;
                        // Extract the text to translate
                        const patterns = [
                            new RegExp(`translate (.*) to ${lang}`, 'i'),
                            new RegExp(`say (.*) in ${lang}`, 'i'),
                            new RegExp(`how do you say (.*) in ${lang}`, 'i'),
                            new RegExp(`(.*) in ${lang}`, 'i'),
                            new RegExp(`translate to ${lang}:?\s*(.*)`, 'i'),
                            new RegExp(`(.*) to ${lang}`, 'i')
                        ];
                        
                        for (const pattern of patterns) {
                            const match = query.match(pattern);
                            if (match && match[1]) {
                                textToTranslate = match[1].trim();
                                break;
                            }
                        }
                        break;
                    }
                }
                
                if (targetLang !== 'en' || textToTranslate !== query) {
                    // Perform translation
                    const langNames = {
                        'es': 'Spanish', 'fr': 'French', 'de': 'German', 'zh': 'Chinese',
                        'ja': 'Japanese', 'ko': 'Korean', 'pt': 'Portuguese', 'it': 'Italian',
                        'ru': 'Russian', 'ar': 'Arabic', 'hi': 'Hindi', 'pidgin': 'Pidgin English'
                    };
                    
                    const translated = await translateText(textToTranslate, targetLang);
                    const langName = langNames[targetLang] || targetLang;
                    return `🌐**Translation to ${langName}:**
"${translated}"`;
                }
            }

            // Video generation/creation requests
            if (/video|create video|generate video|make video|film|youtube|vimeo/i.test(lowerQuery)) {
                const videoQuery = query.replace(/video|create|generate|make|film/gi, '').trim();
                const videoResult = await generateVideo(videoQuery || query);
                return videoResult;
            }

            // Image generation/creation requests
            if (/generate image|create image|draw|paint|ai art|dall-e|midjourney/i.test(lowerQuery)) {
                const imageQuery = query.replace(/generate|create|draw|paint|image/gi, '').trim();
                const imageGenResult = await generateImage(imageQuery || query);
                return imageGenResult;
            }

            // Code generation/creation requests
            if (/code|program|script|function|class|python|javascript|java|c\+\+|html|css/i.test(lowerQuery)) {
                const codeResult = await generateCode(query, lowerQuery);
                return codeResult;
            }

            // Math detection
            if (/[\d\+\-\*\/\(\)\^]/.test(query) || /calculate|math|solve|equals/.test(lowerQuery)) {
                const mathResult = await solveMath(query);
                if (mathResult) return mathResult;
            }

            // Image search/display requests
            if (/image|picture|photo|show|see/i.test(lowerQuery)) {
                const imageQuery = query.replace(/image|picture|photo|show|see/gi, '').trim();
                const imageResult = await searchImages(imageQuery || query);
                if (imageResult) return imageResult;
            }

            // League table requests
            const leagueKeywords = ['league table', 'standings', 'league standings', 'table', 'premier league', 'epl', 'la liga', 'serie a', 'ligue 1', 'bundesliga', 'champions league', 'eredivisie', 'primeira', 'mls', 'all leagues', 'fixture', 'fixtures', 'match', 'matches', 'upcoming', 'schedule', 'kick off', 'kickoff'];
            const isLeagueQuery = leagueKeywords.some(keyword => lowerQuery.includes(keyword));
            
            if (isLeagueQuery) {
                let leagueTableHTML = '';
                
                // Check if asking for fixtures
                const isFixtureQuery = /fixture|match|game|kick|upcoming|schedule/i.test(lowerQuery);
                
                if (lowerQuery.includes('all leagues') || lowerQuery.includes('all tables') || lowerQuery.includes('all fixtures')) {
                    // Show all major leagues with both fixtures and tables
                    const leagues = ['premier league', 'la liga', 'serie a', 'ligue 1', 'bundesliga', 'champions league', 'eredivisie', 'primeira', 'mls'];
                    for (const league of leagues) {
                        if (isFixtureQuery) {
                            const fixtures = createFixturesHTML(league);
                            if (fixtures) leagueTableHTML += fixtures;
                        } else {
                            const table = createLeagueTableHTML(league);
                            if (table) leagueTableHTML += table;
                        }
                    }
                    return leagueTableHTML || "No data found. Try: Premier League, La Liga, Serie A, Ligue 1, Bundesliga, Champions League";
                } else {
                    // Detect specific league (including aliases like epl for premier league)
                    const leagues = ['premier league', 'la liga', 'serie a', 'ligue 1', 'bundesliga', 'champions league'];
                    
                    // Check for EPL alias
                    if (lowerQuery.includes('epl')) {
                        if (isFixtureQuery) {
                            const fixtures = createFixturesHTML('premier league');
                            const table = createLeagueTableHTML('premier league');
                            return (fixtures || '') + (table || '');
                        } else {
                            const table = createLeagueTableHTML('premier league');
                            if (table) return table;
                        }
                    }
                    
                    for (const league of leagues) {
                        if (lowerQuery.includes(league)) {
                            if (isFixtureQuery) {
                                const fixtures = createFixturesHTML(league);
                                const table = createLeagueTableHTML(league);
                                return (fixtures || '') + (table || '');
                            } else {
                                const table = createLeagueTableHTML(league);
                                if (table) return table;
                            }
                        }
                    }
                    // If no specific league found, show popular ones
                    if (lowerQuery.includes('table') || lowerQuery.includes('standings')) {
                        const defaultLeague = createLeagueTableHTML('premier league');
                        if (defaultLeague) return defaultLeague;
                    }
                    // If asking for all fixtures/matches
                    if (isFixtureQuery && (lowerQuery.includes('all') || lowerQuery.includes('fixtures'))) {
                        const leagues = ['premier league', 'la liga', 'serie a', 'ligue 1', 'bundesliga', 'champions league'];
                        for (const league of leagues) {
                            const fixtures = createFixturesHTML(league);
                            if (fixtures) leagueTableHTML += fixtures;
                        }
                        return leagueTableHTML || "No fixtures found";
                    }
                }
            }
            
            // Country information requests - check for country queries
            const countryKeywords = ['country', 'countries', 'population', 'president of', 'capital of', 'where is', 'location of', 'tell me about', 'info on'];
            const hasCountryKeyword = countryKeywords.some(kw => lowerQuery.includes(kw));
            
            // Try to find country in query
            const allCountries = ['nigeria','egypt','south africa','kenya','morocco','ethiopia','ghana','tanzania','algeria','tunisia','uganda','sudan','cameroon','ivory coast','madagascar','mozambique','angola','senegal','zimbabwe','rwanda','united states','usa','america','canada','mexico','brazil','argentina','colombia','peru','venezuela','chile','ecuador','bolivia','paraguay','uruguay','united kingdom','uk','france','germany','italy','spain','poland','netherlands','belgium','sweden','norway','denmark','finland','portugal','greece','austria','switzerland','czech republic','romania','hungary','ukraine','russia','china','japan','india','south korea','indonesia','thailand','vietnam','philippines','malaysia','singapore','pakistan','bangladesh','iran','iraq','saudi arabia','united arab emirates','uae','israel','turkey','qatar','kuwait','lebanon','jordan','australia','new zealand','fiji','papua new guinea','north korea','taiwan','afghanistan','myanmar','sri lanka'];
            
            let foundCountry = null;
            for (const country of allCountries) {
                if (lowerQuery.includes(country)) {
                    foundCountry = country;
                    break;
                }
            }
            
            if (foundCountry || hasCountryKeyword) {
                // Build a country info response
                const countryData = {
                    'united states': '🇺🇸 USA: Location - North America | Capital - Washington D.C. | Population - 335 million | President - Joe Biden | GDP - $26 trillion+ | Major cities: NYC, LA, Chicago | Language: English',
                    'usa': '🇺🇸 USA: Location - North America | Capital - Washington D.C. | Population - 335 million | President - Joe Biden | GDP - $26 trillion+ | Major cities: NYC, LA, Chicago | Language: English',
                    'america': '🇺🇸 USA: Location - North America | Capital - Washington D.C. | Population - 335 million | President - Joe Biden | GDP - $26 trillion+ | Major cities: NYC, LA, Chicago | Language: English',
                    'canada': '🇨🇦 CANADA: Location - North America | Capital - Ottawa | Population - 40 million | Prime Minister - Justin Trudeau | GDP - $2 trillion+ | Major cities: Toronto, Vancouver, Montreal | Languages: English, French',
                    'mexico': '🇲🇽 MEXICO: Location - North America | Capital - Mexico City | Population - 130 million | President - Claudia Sheinbaum | GDP - $1.5 trillion+ | Language: Spanish',
                    'brazil': '🇧🇷 BRAZIL: Location - South America | Capital - Brasília | Population - 215 million | President - Luiz Inácio Lula da Silva | GDP - $2 trillion+ | Language: Portuguese',
                    'argentina': '🇦🇷 ARGENTINA: Location - South America | Capital - Buenos Aires | Population - 46 million | President - Javier Milei | GDP - $600 billion | Language: Spanish',
                    'united kingdom': '🇬🇧 UK: Location - Western Europe | Capital - London | Population - 68 million | Prime Minister - Keir Starmer | GDP - $3 trillion+ | Language: English',
                    'uk': '🇬🇧 UK: Location - Western Europe | Capital - London | Population - 68 million | Prime Minister - Keir Starmer | GDP - $3 trillion+ | Language: English',
                    'france': '🇫🇷 FRANCE: Location - Western Europe | Capital - Paris | Population - 68 million | President - Emmanuel Macron | GDP - $3 trillion+ | Language: French',
                    'germany': '🇩🇪 GERMANY: Location - Central Europe | Capital - Berlin | Population - 84 million | Chancellor - Olaf Scholz | GDP - $4.5 trillion+ | Language: German',
                    'italy': '🇮🇹 ITALY: Location - Southern Europe | Capital - Rome | Population - 59 million | President - Sergio Mattarella | GDP - $2 trillion+ | Language: Italian',
                    'spain': '🇪🇸 SPAIN: Location - Southern Europe | Capital - Madrid | Population - 48 million | President - Pedro Sánchez | GDP - $1.5 trillion+ | Language: Spanish',
                    'china': '🇨🇳 CHINA: Location - East Asia | Capital - Beijing | Population - 1.4 billion | President - Xi Jinping | GDP - $18 trillion+ | Language: Mandarin',
                    'japan': '🇯🇵 JAPAN: Location - East Asia | Capital - Tokyo | Population - 125 million | Prime Minister - Shigeru Ishiba | GDP - $4.5 trillion+ | Language: Japanese',
                    'india': '🇮🇳 INDIA: Location - South Asia | Capital - New Delhi | Population - 1.4 billion | President - Droupadi Murmu | Prime Minister - Narendra Modi | GDP - $3.7 trillion+ | Languages: Hindi, English',
                    'russia': '🇷🇺 RUSSIA: Location - Eastern Europe/North Asia | Capital - Moscow | Population - 144 million | President - Vladimir Putin | GDP - $2 trillion+ | Language: Russian',
                    'nigeria': '🇳🇬 NIGERIA: Location - West Africa | Capital - Abuja | Population - 218 million | President - Bola Ahmed Tinubu | Major cities: Lagos, Kano | Language: English',
                    'egypt': '🇪🇬 EGYPT: Location - North Africa | Capital - Cairo | Population - 110 million | President - Abdel Fattah el-Sisi | Language: Arabic',
                    'south africa': '🇿🇦 SOUTH AFRICA: Location - Southern Africa | Capital - Pretoria | Population - 60 million | President - Cyril Ramaphosa | Languages: English, Afrikaans',
                    'kenya': '🇰🇪 KENYA: Location - East Africa | Capital - Nairobi | Population - 55 million | President - William Ruto | Language: Swahili',
                    'australia': '🇦🇺 AUSTRALIA: Location - Oceania | Capital - Canberra | Population - 26 million | Prime Minister - Anthony Albanese | GDP - $1.7 trillion+ | Language: English',
                    'indonesia': '🇮🇩 INDONESIA: Location - Southeast Asia | Capital - Jakarta | Population - 277 million | President - Prabowo Subianto | Language: Indonesian',
                    'south korea': '🇰🇷 SOUTH KOREA: Location - East Asia | Capital - Seoul | Population - 52 million | President - Yoon Suk-yeol | GDP - $1.8 trillion+ | Language: Korean',
                    'turkey': '🇹🇷 TURKEY: Location - Middle East/Europe | Capital - Ankara | Population - 85 million | President - Recep Tayyip Erdoğan | Language: Turkish',
                    'saudi arabia': '🇸🇦 SAUDI ARABIA: Location - Middle East | Capital - Riyadh | Population - 36 million | King - Salman | Language: Arabic'
                };
                
                if (foundCountry && countryData[foundCountry.toLowerCase()]) {
                    return countryData[foundCountry.toLowerCase()];
                } else if (hasCountryKeyword && !foundCountry) {
                    return "🌍 I have information about countries worldwide! Ask me about any specific country like 'tell me about USA' or 'what is the population of Nigeria' or 'who is the president of Brazil' and I'll provide details on location, capital, leader, and population.";
                }
            }
            
            // Settings/API Key questions - open settings modal
            if (lowerQuery.includes('settings') || lowerQuery.includes('api key') || lowerQuery.includes('configure') || lowerQuery.includes('open settings')) {
                // Trigger settings modal to open using direct DOM access
                setTimeout(() => {
                    const modal = document.getElementById('settingsModal');
                    const btn = document.getElementById('settingsBtn');
                    if (modal) {
                        modal.style.display = 'flex';
                    }
                    if (btn) {
                        btn.click();
                    }
                }, 0);
                return "⚙️ Opening settings for you! Here you can configure your API key, customize colors, and adjust language preferences. Click the save button when done!";
            }

            // Try Wikipedia for factual topics
            const wikiResult = await searchWikipedia(query);
            if (wikiResult) return wikiResult;
            if (wikiResult) return wikiResult;

            // Try smart AI (includes ChatGPT API if key provided)
            const aiResponse = await getAIResponse(query);
            return aiResponse;
        }

        // Voice input
        recognition.onstart = () => {
            isListening = true;
            micBtn.classList.add('listening');
            micBtn.textContent = '🔴';
        };

        recognition.onend = () => {
            isListening = false;
            micBtn.classList.remove('listening');
            micBtn.textContent = '🎤';
        };

        if (recognition) recognition.onresult = (event) => {
            let transcript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }
            messageInput.value = transcript;
        };

        micBtn.addEventListener('click', () => {
            if (isListening) {
                recognition.stop();
            } else {
                recognition.start();
            }
        });

        // ========================
        // IMAGE CREATION FUNCTION
        // ========================
        async function createImage(query) {
            const q = query.toLowerCase();
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = 800;
            canvas.height = 600;
            
            // Detect image type from query
            let bgColor1 = '#0ba6ac', bgColor2 = '#08919a', symbol = '⚡', title = 'REXONA';
            
            // Nature/Green themes
            if (q.includes('tree') || q.includes('forest') || q.includes('nature') || q.includes('plant') || q.includes('garden') || q.includes('leaf')) {
                bgColor1 = '#2d5a27'; bgColor2 = '#1a3d15'; symbol = '🌳'; title = 'NATURE';
            }
            // Sky/Cloud themes
            else if (q.includes('sky') || q.includes('cloud') || q.includes('sun') || q.includes('moon') || q.includes('star') || q.includes('space')) {
                bgColor1 = '#1a237e'; bgColor2 = '#0d1b4a'; symbol = '⭐'; title = 'SKY';
            }
            // Water/Ocean themes
            else if (q.includes('water') || q.includes('ocean') || q.includes('sea') || q.includes('fish') || q.includes('beach')) {
                bgColor1 = '#006064'; bgColor2 = '#00363a'; symbol = '🌊'; title = 'OCEAN';
            }
            // Fire/Heat themes
            else if (q.includes('fire') || q.includes('hot') || q.includes('flame') || q.includes('sunset')) {
                bgColor1 = '#d84315'; bgColor2 = '#bf360c'; symbol = '🔥'; title = 'FIRE';
            }
            // Flower/Garden
            else if (q.includes('flower') || q.includes('rose') || q.includes('garden') || q.includes('bloom')) {
                bgColor1 = '#e91e63'; bgColor2 = '#ad1457'; symbol = '🌸'; title = 'FLOWER';
            }
            // Heart/Love
            else if (q.includes('heart') || q.includes('love') || q.includes('valentine')) {
                bgColor1 = '#e91e63'; bgColor2 = '#c2185b'; symbol = '❤️'; title = 'LOVE';
            }
            // Music
            else if (q.includes('music') || q.includes('song') || q.includes('dance') || q.includes('party')) {
                bgColor1 = '#7b1fa2'; bgColor2 = '#4a148c'; symbol = '🎵'; title = 'MUSIC';
            }
            // Food
            else if (q.includes('food') || q.includes('fruit') || q.includes('pizza') || q.includes('cake')) {
                bgColor1 = '#ff9800'; bgColor2 = '#e65100'; symbol = '🍕'; title = 'FOOD';
            }
            // Sports
            else if (q.includes('sport') || q.includes('football') || q.includes('soccer') || q.includes('ball')) {
                bgColor1 = '#2e7d32'; bgColor2 = '#1b5e20'; symbol = '⚽'; title = 'SPORTS';
            }
            // Tech/Computer
            else if (q.includes('tech') || q.includes('computer') || q.includes('code') || q.includes('ai') || q.includes('robot')) {
                bgColor1 = '#1565c0'; bgColor2 = '#0d47a1'; symbol = '💻'; title = 'TECH';
            }
            // Money/Business
            else if (q.includes('money') || q.includes('business') || q.includes('dollar') || q.includes('gold')) {
                bgColor1 = '#fbc02d'; bgColor2 = '#f57f17'; symbol = '💰'; title = 'BUSINESS';
            }
            // Book/Education
            else if (q.includes('book') || q.includes('school') || q.includes('learn') || q.includes('study')) {
                bgColor1 = '#5d4037'; bgColor2 = '#3e2723'; symbol = '📚'; title = 'LEARNING';
            }
            // Heart/Health
            else if (q.includes('health') || q.includes('medical') || q.includes('hospital') || q.includes('doctor')) {
                bgColor1 = '#c62828'; bgColor2 = '#b71c1c'; symbol = '❤️'; title = 'HEALTH';
            }
            // Home/House
            else if (q.includes('home') || q.includes('house') || q.includes('building') || q.includes('city')) {
                bgColor1 = '#546e7a'; bgColor2 = '#37474f'; symbol = '🏠'; title = 'HOME';
            }
            // Car/Vehicle
            else if (q.includes('car') || q.includes('vehicle') || q.includes('bike') || q.includes('road')) {
                bgColor1 = '#455a64'; bgColor2 = '#263238'; symbol = '🚗'; title = 'VEHICLE';
            }
            // Animal/Pet
            else if (q.includes('animal') || q.includes('dog') || q.includes('cat') || q.includes('bird')) {
                bgColor1 = '#8d6e63'; bgColor2 = '#5d4037'; symbol = '🐕'; title = 'ANIMAL';
            }
            // Christmas/Holiday
            else if (q.includes('christmas') || q.includes('snow') || q.includes('winter') || q.includes('holiday')) {
                bgColor1 = '#1b5e20'; bgColor2 = '#0d3811'; symbol = '🎄'; title = 'HOLIDAY';
            }
            
            // Background
            const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
            gradient.addColorStop(0, bgColor1);
            gradient.addColorStop(1, bgColor2);
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Decorative elements
            ctx.fillStyle = 'rgba(255,255,255,0.1)';
            for (let i = 0; i < 12; i++) {
                ctx.beginPath();
                ctx.arc(Math.random()*canvas.width, Math.random()*canvas.height, Math.random()*60+20, 0, Math.PI*2);
                ctx.fill();
            }
            
            // Symbol
            ctx.font = '80px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(symbol, canvas.width/2, canvas.height/2 - 60);
            
            // Title
            ctx.fillStyle = 'white';
            ctx.font = 'bold 50px Arial';
            ctx.fillText(title, canvas.width/2, canvas.height/2 + 20);
            
            // Subtitle from query
            ctx.font = '20px Arial';
            const words = query.split(' ').slice(0,4).join(' ');
            ctx.fillText(words.substring(0,30), canvas.width/2, canvas.height/2 + 60);
            
            // REXONA branding
            ctx.font = '14px Arial';
            ctx.fillText('Generated by REXONA AI', canvas.width/2, canvas.height - 20);
            
            const dataURL = canvas.toDataURL('image/png');
            return `<div style="text-align:center;">
                <p>🖼️ <strong>Image Created: ${title}</strong></p>
                <img src="${dataURL}" style="max-width:100%; border-radius:10px; box-shadow:0 4px 20px rgba(0,0,0,0.3);">
                <p style="margin-top:10px; color:#888;">Based on: "${query}"</p>
            </div>`;
        }

        // ========================
        // QUOTE/PROPOSAL FUNCTION
        // ========================
        async function createQuote(query) {
            const lowerQuery = query.toLowerCase();
            
            // CCTV/Security Cameras
            if (lowerQuery.includes('cctv') || lowerQuery.includes('camera') || lowerQuery.includes('security camera') || lowerQuery.includes('surveillance')) {
                return `<div style="background:#1a1a1a; padding:20px; border-radius:10px; color:white;">
<h3 style="color:#0ba6ac; margin-top:0;">📹 CCTV SECURITY SYSTEM QUOTE</h3>

<h4>Package 1: Basic Home Security (4 Cameras)</h4>
<ul style="color:#ccc;">
    <li>4 x 2MP Indoor/Outdoor Dome Cameras</li>
    <li>4-Channel DVR with 1TB Hard Drive</li>
    <li>Power Supply Unit</li>
    <li>Cabling and Connectors</li>
    <li>Installation and Setup</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $800 - $1,200</p>

<h4>Package 2: Professional Home Security (8 Cameras)</h4>
<ul style="color:#ccc;">
    <li>8 x 5MP PoE Bullet Cameras</li>
    <li>8-Channel NVR with 2TB Hard Drive</li>
    <li>Night Vision up to 30m</li>
    <li>Mobile App Viewing</li>
    <li>Professional Installation</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $1,500 - $2,500</p>

<h4>Package 3: Commercial/Office (16+ Cameras)</h4>
<ul style="color:#ccc;">
    <li>16 x 8MP IP Cameras with AI Detection</li>
    <li>16-Channel NVR with 4TB Storage</li>
    <li>Remote Monitoring System</li>
    <li>Face Recognition & License Plate Reading</li>
    <li>Full Professional Installation</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $4,000 - $8,000+</p>

<p style="color:#888; font-size:12px;">*Prices may vary based on location, brand (Hikvision, Dahua, Axis), and specific requirements.</p>
</div>`;
            }
            
            // Electric Fence
            if (lowerQuery.includes('electric fence') || lowerQuery.includes('perimeter') || lowerQuery.includes('boundary')) {
                return `<div style="background:#1a1a1a; padding:20px; border-radius:10px; color:white;">
<h3 style="color:#0ba6ac; margin-top:0;">⚡ ELECTRIC FENCING QUOTE</h3>

<h4>Package 1: Residential Perimeter (100-200 meters)</h4>
<ul style="color:#ccc;">
    <li>Electric Fence Wire (12 lines)</li>
    <li>Energizer 4-Joule Output</li>
    <li>Aluminum Poles and Insulators</li>
    <li>Warning Signs</li>
    <li>Gate Automation (1 gate)</li>
    <li>Installation and Testing</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $1,500 - $2,500</p>

<h4>Package 2: Large Residential (200-400 meters)</h4>
<ul style="color:#ccc;">
    <li>Electric Fence Wire (16 lines)</li>
    <li>Energizer 6-Joule Output</li>
    <li>Steel Poles with Concrete Base</li>
    <li>Smart Monitor (GSM Alert)</li>
    <li>Gate Automation (2 gates)</li>
    <li>Full Installation</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $3,000 - $5,000</p>

<h4>Package 3: Commercial/Industrial</h4>
<ul style="color:#ccc;">
    <li>High-Security Electric Fence (20+ lines)</li>
    <li>Double Energizer System</li>
    <li>Integrated CCTV Monitoring</li>
    <li>24/7 Alarm Monitoring</li>
    <li>Multiple Gate Automation</li>
    <li>Full Perimeter Security System</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $8,000 - $20,000+</p>

<p style="color:#888; font-size:12px;">*Prices depend on perimeter length, terrain, power requirements.</p>
</div>`;
            }
            
            // Fiber Optics
            if (lowerQuery.includes('fiber') || lowerQuery.includes('fibre') || lowerQuery.includes('optical') || lowerQuery.includes('network cable')) {
                return `<div style="background:#1a1a1a; padding:20px; border-radius:10px; color:white;">
<h3 style="color:#0ba6ac; margin-top:0;">🌐 FIBER OPTIC NETWORK QUOTE</h3>

<h4>Package 1: Home/Office Cabling</h4>
<ul style="color:#ccc;">
    <li>Cat6a/Cat7 Ethernet Cabling</li>
    <li>Fiber Drop to Building</li>
    <li>24-Port Patch Panel</li>
    <li>Network Switch (Managed)</li>
    <li>Rack Mount Installation</li>
    <li>Testing and Certification</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $1,000 - $3,000</p>

<h4>Package 2: Multi-Building Fiber</h4>
<ul style="color:#ccc;">
    <li>Single Mode Fiber Cable (Outdoor)</li>
    <li>Fiber Splicing (Fusion)</li>
    <li>Media Converters</li>
    <li>OM4 Multimode for Building</li>
    <li>Fiber Termination Boxes</li>
    <li>Complete Installation</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $3,000 - $8,000</p>

<h4>Package 3: Commercial Fiber Network</h4>
<ul style="color:#ccc;">
    <li>Complete Fiber Backbone</li>
    <li>12/24 Core Underground Cable</li>
    <li>ODF (Optical Distribution Frame)</li>
    <li>Core Router Installation</li>
    <li>Network Security Setup</li>
    <li>Full Project Management</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $15,000 - $50,000+</p>

<p style="color:#888; font-size:12px;">*Pricing depends on distance, cable type, and complexity.</p>
</div>`;
            }
            
            // ACCESS CONTROL
            if (lowerQuery.includes('access control') || lowerQuery.includes('door access') || lowerQuery.includes('card access') || lowerQuery.includes('biometric')) {
                return `<div style="background:#1a1a1a; padding:20px; border-radius:10px; color:white;">
<h3 style="color:#0ba6ac; margin-top:0;">🔐 ACCESS CONTROL SYSTEM QUOTE</h3>

<h4>Package 1: Basic (1-5 Doors)</h4>
<ul style="color:#ccc;">
    <li>5 x RFID Card Readers</li>
    <li>5 x Door Lock Sets</li>
    <li>Access Control Panel</li>
    <li>100 x Access Cards</li>
    <li>Software Installation</li>
    <li>Basic Training</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $2,000 - $3,500</p>

<h4>Package 2: Standard (6-15 Doors)</h4>
<ul style="color:#ccc;">
    <li>10 x Biometric Readers (Fingerprint)</li>
    <li>10 x Electric Strike Locks</li>
    <li>Network Access Panel</li>
    <li>500 x Access Cards</li>
    <li>Time Attendance Module</li>
    <li>Professional Installation</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $5,000 - $10,000</p>

<h4>Package 3: Enterprise (15+ Doors)</h4>
<ul style="color:#ccc;">
    <li>20 x Multi-Biometric Readers</li>
    <li>Face Recognition Terminals</li>
    <li>Centralized Management Software</li>
    <li>Integration with CCTV & Alarm</li>
    <li>Remote Access Control</li>
    <li>Full System Integration</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $15,000 - $30,000+</p>
</div>`;
            }
            
            // ALARM SYSTEM
            if (lowerQuery.includes('alarm') || lowerQuery.includes('intruder') || lowerQuery.includes('burglar')) {
                return `<div style="background:#1a1a1a; padding:20px; border-radius:10px; color:white;">
<h3 style="color:#0ba6ac; margin-top:0;">🚨 ALARM SYSTEM QUOTE</h3>

<h4>Package 1: Home Basic</h4>
<ul style="color:#ccc;">
    <li>Control Panel with Keypad</li>
    <li>4 x PIR Motion Sensors</li>
    <li>6 x Door/Window Contacts</li>
    <li>1 x Siren (Internal)</li>
    <li>1 x External Siren & Strobe</li>
    <li>GSM Dialer (Mobile Alert)</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $500 - $800</p>

<h4>Package 2: Home Premium</h4>
<ul style="color:#ccc;">
    <li>Hybrid Control Panel</li>
    <li>8 x PIR Motion Sensors</li>
    <li>12 x Door/Window Contacts</li>
    <li>Glass Break Sensors</li>
    <li>Smoke/Heat Detectors</li>
    <li>24/7 Monitoring Option</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $1,200 - $2,000</p>

<h4>Package 3: Commercial</h4>
<ul style="color:#ccc;">
    <li>Large Panel (64+ Zones)</li>
    <li>20+ Motion Sensors</li>
    <li>Perimeter Protection</li>
    <li>Integration with CCTV</li>
    <li>24/7 Professional Monitoring</li>
    <li>Mobile App Control</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $4,000 - $10,000+</p>
</div>`;
            }
            
            // INTERCOM/VIDEO DOORPHONE
            if (lowerQuery.includes('intercom') || lowerQuery.includes('doorphone') || lowerQuery.includes('door bell') || lowerQuery.includes('video door')) {
                return `<div style="background:#1a1a1a; padding:20px; border-radius:10px; color:white;">
<h3 style="color:#0ba6ac; margin-top:0;">📞 INTERCOM SYSTEM QUOTE</h3>

<h4>Package 1: Audio Intercom (4 Units)</h4>
<ul style="color:#ccc;">
    <li>Master Station (Indoor)</li>
    <li>3 x Door Stations</li>
    <li>Power Supply</li>
    <li>Wiring (Cabling)</li>
    <li>Installation</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $400 - $700</p>

<h4>Package 2: Video Intercom (4 Units)</h4>
<ul style="color:#ccc;">
    <li>7" Color Monitor</li>
    <li>2 x Video Door Stations</li>
    <li>2 x Audio Only Stations</li>
    <li>Door Release Mechanism</li>
    <li>Memory Recording</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $1,000 - $1,800</p>

<h4>Package 3: IP Video Intercom (Multi-unit)</h4>
<ul style="color:#ccc;">
    <li>IP Door Station with Camera</li>
    <li>Multiple Indoor Monitors</li>
    <li>Mobile App Integration</li>
    <li>Cloud Recording</li>
    <li>Access Control Integration</li>
    <li>Full Installation</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $3,000 - $8,000+</p>
</div>`;
            }
            
            // SOLAR/POWER
            if (lowerQuery.includes('solar') || lowerQuery.includes('inverter') || lowerQuery.includes('battery') || lowerQuery.includes('power backup')) {
                return `<div style="background:#1a1a1a; padding:20px; border-radius:10px; color:white;">
<h3 style="color:#0ba6ac; margin-top:0;">☀️ SOLAR & POWER SYSTEM QUOTE</h3>

<h4>Package 1: Home Backup (1-2kVA)</h4>
<ul style="color:#ccc;">
    <li>1kVA Inverter</li>
    <li>2 x 100Ah Batteries</li>
    <li>Changeover Switch</li>
    <li>Cabling and Distribution</li>
    <li>Installation</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $1,500 - $2,500</p>

<h4>Package 2: Home Solar (3-5kW)</h4>
<ul style="color:#ccc;">
    <li>3kW Solar Panels</li>
    <li>3kVA Hybrid Inverter</li>
    <li>4 x 200Ah Batteries</li>
    <li>Mounting Structure</li>
    <li>Monitoring System</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $8,000 - $15,000</p>

<h4>Package 3: Commercial Solar (10kW+)</h4>
<ul style="color:#ccc;">
    <li>10kW Solar Panel Array</li>
    <li>10kVA Grid-Tied Inverter</li>
    <li>Battery Storage System</li>
    <li>Professional Installation</li>
    <li>Government Rebate Assistance</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $25,000 - $50,000+</p>
</div>`;
            }
            
            // FIRE ALARM
            if (lowerQuery.includes('fire') || lowerQuery.includes('smoke detector') || lowerQuery.includes('sprinkler')) {
                return `<div style="background:#1a1a1a; padding:20px; border-radius:10px; color:white;">
<h3 style="color:#0ba6ac; margin-top:0;">🔥 FIRE ALARM SYSTEM QUOTE</h3>

<h4>Package 1: Small Office (Up to 500 sqm)</h4>
<ul style="color:#ccc;">
    <li>Addressable Fire Panel</li>
    <li>10 x Smoke Detectors</li>
    <li>5 x Heat Detectors</li>
    <li>Manual Call Points</li>
    <li>Sounders & Beacons</li>
    <li>Certification</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $3,000 - $5,000</p>

<h4>Package 2: Medium Building (500-2000 sqm)</h4>
<ul style="color:#ccc;">
    <li>Addressable Control Panel</li>
    <li>25 x Smoke/Heat Detectors</li>
    <li>8 x Manual Call Points</li>
    <li>Fire Alarm Sounders</li>
    <li>Emergency Lighting</li>
    <li>Full Certification</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $8,000 - $15,000</p>

<h4>Package 3: Large Commercial/Industrial</h4>
<ul style="color:#ccc;">
    <li>Networked Fire Panels</li>
    <li>50+ Intelligent Detectors</li>
    <li>Gas Detection Systems</li>
    <li>Sprinkler Integration</li>
    <li>Building Management Integration</li>
    <li>24/7 Monitoring</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $25,000 - $100,000+</p>
</div>`;
            }
            
            // HOME AUTOMATION / SMART HOME
            if (lowerQuery.includes('smart home') || lowerQuery.includes('home automation') || lowerQuery.includes('iot') || lowerQuery.includes('automation')) {
                return `<div style="background:#1a1a1a; padding:20px; border-radius:10px; color:white;">
<h3 style="color:#0ba6ac; margin-top:0;">🏠 SMART HOME AUTOMATION QUOTE</h3>

<h4>Package 1: Basic Smart Home</h4>
<ul style="color:#ccc;">
    <li>Smart Hub/Controller</li>
    <li>6 x Smart Light Switches</li>
    <li>3 x Smart Plugs</li>
    <li>Smart Thermostat</li>
    <li>Mobile App Setup</li>
    <li>Basic Automation Scenes</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $1,000 - $2,000</p>

<h4>Package 2: Complete Smart Home</h4>
<ul style="color:#ccc;">
    <li>Professional Smart Hub</li>
    <li>15+ Smart Switches/Dimmers</li>
    <li>Smart Locks (4 doors)</li>
    <li>CCTV Integration</li>
    <li>Voice Control (Alexa/Google)</li>
    <li>Energy Monitoring</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $5,000 - $10,000</p>

<h4>Package 3: Luxury/Enterprise Home</h4>
<ul style="color:#ccc;">
    <li>Central Control System</li>
    <li>Full Lighting Control</li>
    <li>Climate Control</li>
    <li>Multi-room Audio/Video</li>
    <li>Security Integration</li>
    <li>Custom Programming</li>
</ul>
<p style="color:#17ddbc; font-weight:bold;">PRICE: $20,000 - $50,000+</p>
</div>`;
            }
            
            // Default quote response
            return `<div style="background:#1a1a1a; padding:20px; border-radius:10px; color:white;">
<h3 style="color:#0ba6ac; margin-top:0;">📋 QUOTATION REQUEST</h3>
<p>I'd be happy to help you with a quote! Here are services I can quote for:</p>
<ul style="color:#ccc;">
    <li><strong>CCTV</strong> - Security cameras for home or business</li>
    <li><strong>Electric Fence</strong> - Perimeter security</li>
    <li><strong>Fiber Optics</strong> - Network cabling</li>
    <li><strong>Access Control</strong> - Door entry systems</li>
    <li><strong>Alarm Systems</strong> - Intruder alarms</li>
    <li><strong>Intercom</strong> - Video doorphone systems</li>
    <li><strong>Solar/Power</strong> - Inverters and batteries</li>
    <li><strong>Fire Alarm</strong> - Fire detection systems</li>
    <li><strong>Smart Home</strong> - Home automation</li>
</ul>
<p style="color:#17ddbc;">Please tell me which service you need and your requirements (number of cameras, doors, area size, etc.)!</p>
</div>`;
        }

        // ========================
        // CODE GENERATION FUNCTION
        // ========================
        async function generateCode(query) {
            const lowerQuery = query.toLowerCase();
            
            // Detect what type of code to write
            if (lowerQuery.includes('calculator')) {
                return `<div style="background:#1a1a1a; padding:15px; border-radius:8px; font-family:monospace; color:#17ddbc;">
<h4 style="color:white; margin:0 0 10px 0;">🧮 Simple Calculator</h4>
<pre style="margin:0; overflow-x:auto;">
function calculator(a, b, operator) {
    switch(operator) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return b !== 0 ? a / b : 'Error';
        default: return 'Invalid operator';
    }
}

console.log(calculator(10, 5, '+')); // 15
console.log(calculator(10, 5, '*')); // 50
</pre>
<p style="color:#888; font-size:12px;">This JavaScript code creates a simple calculator function.</p>
</div>`;
            }
            
            if (lowerQuery.includes('weather')) {
                return `<div style="background:#1a1a1a; padding:15px; border-radius:8px; font-family:monospace; color:#17ddbc;">
<h4 style="color:white; margin:0 0 10px 0;">🌤️ Weather App Template</h4>
<pre style="margin:0; overflow-x:auto;">
// Weather API Integration
const getWeather = async (city) => {
    const apiKey = 'YOUR_API_KEY';
    const url = \`https://api.weather.com/\${city}\`;
    
    try {
        const response = await fetch(url);
        const data = await response.json();
        return {
            temp: data.main.temp,
            condition: data.weather[0].description,
            humidity: data.main.humidity
        };
    } catch (error) {
        return 'Error fetching weather';
    }
};

// Usage
getWeather('London').then(console.log);
</pre>
<p style="color:#888; font-size:12px;">This JavaScript code shows how to fetch weather data from an API.</p>
</div>`;
            }
            
            if (lowerQuery.includes('game') || lowerQuery.includes(' snake') || lowerQuery.includes('pong')) {
                return `<div style="background:#1a1a1a; padding:15px; border-radius:8px; font-family:monospace; color:#17ddbc;">
<h4 style="color:white; margin:0 0 10px 0;">🎮 Simple Game Template</h4>
<pre style="margin:0; overflow-x:auto;">
// Simple Number Guessing Game
const playGame = () => {
    const target = Math.floor(Math.random() * 100) + 1;
    let attempts = 0;
    
    return {
        guess(num) {
            attempts++;
            if (num === target) return \`Winner in \${attempts} tries!\`;
            if (num < target) return 'Too low!';
            return 'Too high!';
        }
    };
};

// Usage
const game = playGame();
game.guess(50); // 'Too high!'
</pre>
<p style="color:#888; font-size:12px;">This JavaScript code creates a simple number guessing game.</p>
</div>`;
            }
            
            if (lowerQuery.includes('website') || lowerQuery.includes('html') || lowerQuery.includes('web page')) {
                return `<div style="background:#1a1a1a; padding:15px; border-radius:8px; font-family:monospace; color:#17ddbc;">
<h4 style="color:white; margin:0 0 10px 0;">🌐 Basic Website Template</h4>
<pre style="margin:0; overflow-x:auto;">
&lt;!DOCTYPE html&gt;
&lt;html&gt;
&lt;head&gt;
    &lt;title&gt;My Website&lt;/title&gt;
    &lt;style&gt;
        body { font-family: sans-serif; }
        .header { 
            background: #0ba6ac; 
            padding: 20px; 
            color: white; 
        }
    &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
    &lt;div class="header"&gt;
        &lt;h1&gt;Welcome!&lt;/h1&gt;
    &lt;/div&gt;
    &lt;p&gt;Your content here.&lt;/p&gt;
&lt;/body&gt;
&lt;/html&gt;
</pre>
<p style="color:#888; font-size:12px;">This is a basic HTML template for a website.</p>
</div>`;
            }
            
            if (lowerQuery.includes('api') || lowerQuery.includes('fetch') || lowerQuery.includes('data')) {
                return `<div style="background:#1a1a1a; padding:15px; border-radius:8px; font-family:monospace; color:#17ddbc;">
<h4 style="color:white; margin:0 0 10px 0;">📡 API Fetch Example</h4>
<pre style="margin:0; overflow-x:auto;">
// Fetch data from an API
async function fetchData(url) {
    try {
        const response = await fetch(url, {
            headers: {
                'Authorization': 'Bearer YOUR_TOKEN',
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error(\`HTTP \${response.status}\`);
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error:', error);
        return null;
    }
}

// Usage
fetchData('https://api.example.com/data');
</pre>
<p style="color:#888; font-size:12px;">This JavaScript code shows how to fetch data from an API.</p>
</div>`;
            }
            
            // Default code response
            return `<div style="background:#1a1a1a; padding:15px; border-radius:8px; font-family:monospace; color:#17ddbc;">
<h4 style="color:white; margin:0 0 10px 0;">💻 JavaScript Code</h4>
<pre style="margin:0; overflow-x:auto;">
// REXONA AI - Code Generator
const rexona = {
    name: 'REXONA AI',
    version: '1.0',
    features: ['AI Chat', 'Sports', 'Translation', 'Code'],
    
    greet() {
        return \`Hello! I am \${this.name}\`;
    },
    
    help() {
        return this.features.join(', ');
    }
};

// Use rexona.greet() or rexona.help()
console.log(rexona.greet());
</pre>
<p style="color:#888; font-size:12px;">I've generated this JavaScript code for you! Ask me to write code for specific tasks like a calculator, weather app, game, or website.</p>
</div>`;
        }

        async function sendMessage() {
            let text = messageInput.value.trim();
            if (!text) return;

            // Add user message
            addMessage(text, true);
            messageInput.value = '';
            messageInput.focus();

            // Show typing
            addMessage("REXONA is thinking...", false);
            const typingMessage = messagesDiv.lastChild;

            // Process query
            let result = await processQuery(text);
            
            // Translate output if needed
            const outputLang = outputLanguageSelect.value;
            if (outputLang !== 'en') {
                result = await translateText(result, outputLang);
            }

            // Show result
            typingMessage.remove();
            addMessage(result, false, true);
        }

        sendBtn.addEventListener('click', sendMessage);
        messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendMessage();
        });


/* ==========================================================
   UI ADDITIONS: login, history, delete history, theme panel.
   Your API section above remains unchanged.
   ========================================================== */

(function () {
  const authScreen = document.getElementById("authScreen");
  const app = document.getElementById("app");
  const signupFields = document.getElementById("signupFields");
  const displayNameInput = document.getElementById("displayNameInput");
  const emailInput = document.getElementById("emailInput");
  const passwordInput = document.getElementById("passwordInput");
  const authMainBtn = document.getElementById("authMainBtn");
  const switchAuthBtn = document.getElementById("switchAuthBtn");
  const switchText = document.getElementById("switchText");
  const authSubtitle = document.getElementById("authSubtitle");
  const guestBtn = document.getElementById("guestBtn");

  const sidebarName = document.getElementById("sidebarName");
  const sidebarMode = document.getElementById("sidebarMode");
  const sidebarAvatar = document.getElementById("sidebarAvatar");
  const logoutBtn = document.getElementById("logoutBtn");

  const newChatBtn = document.getElementById("newChatBtn");
  const historyList = document.getElementById("historyList");
  const chatTitle = document.getElementById("chatTitle");
  const clearChatBtn = document.getElementById("clearChatBtn");
  const exportBtn = document.getElementById("exportBtn");
  const voiceBtn = document.getElementById("voiceBtn");
  const stopBtn = document.getElementById("stopBtn");

  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const themePanel = document.getElementById("themePanel");
  const closeThemeBtn = document.getElementById("closeThemeBtn");
  const themeCards = document.querySelectorAll(".theme-card");

  const STORAGE_USERS = "rexona_users";
  const STORAGE_SESSION = "rexona_session";
  const STORAGE_THEME = "rexona_theme";

  let isSignIn = false;
  let currentUser = JSON.parse(localStorage.getItem(STORAGE_SESSION)) || null;
  let currentChatId = null;

  function getUsers() {
    return JSON.parse(localStorage.getItem(STORAGE_USERS)) || {};
  }

  function saveUsers(users) {
    localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
  }

  function userKey() {
    return currentUser?.email || "guest";
  }

  function chatsKey() {
    return "rexona_chats_" + userKey();
  }

  function getChats() {
    return JSON.parse(localStorage.getItem(chatsKey())) || [];
  }

  function saveChats(chats) {
    localStorage.setItem(chatsKey(), JSON.stringify(chats));
  }

  function createChat(title = "New Chat") {
    const chat = {
      id: Date.now().toString(),
      title,
      messages: [],
      createdAt: new Date().toISOString()
    };

    const chats = getChats();
    chats.unshift(chat);
    saveChats(chats);

    currentChatId = chat.id;
    if (chatTitle) chatTitle.textContent = title;
    if (messagesDiv) messagesDiv.innerHTML = "";
    renderHistory();
  }

  function getCurrentChat() {
    return getChats().find(chat => chat.id === currentChatId);
  }

  function updateChat(updated) {
    const chats = getChats();
    const index = chats.findIndex(chat => chat.id === updated.id);
    if (index !== -1) {
      chats[index] = updated;
      saveChats(chats);
    }
  }

  function showAuthMode() {
    if (!signupFields) return;

    if (isSignIn) {
      signupFields.style.display = "none";
      authSubtitle.textContent = "Sign in to your account";
      authMainBtn.textContent = "Sign In";
      switchText.textContent = "Don't have an account?";
      switchAuthBtn.textContent = "Create Account";
    } else {
      signupFields.style.display = "block";
      authSubtitle.textContent = "Create your account";
      authMainBtn.textContent = "Create Account";
      switchText.textContent = "Already have an account?";
      switchAuthBtn.textContent = "Sign In";
    }
  }

  function setUserUI() {
    const name = currentUser?.name || "Guest";
    const email = currentUser?.email || "guest";

    sidebarName.textContent = currentUser?.guest ? "Guest (not signed in)" : name;
    sidebarMode.textContent = currentUser?.guest ? "Browsing as guest" : email;
    sidebarAvatar.textContent = name.charAt(0).toUpperCase();
  }

  function openApp(user) {
    currentUser = user;
    localStorage.setItem(STORAGE_SESSION, JSON.stringify(user));

    authScreen.classList.add("hidden");
    app.classList.remove("hidden");

    setUserUI();

    const chats = getChats();
    if (chats.length === 0) {
      createChat("New Chat");
    } else {
      currentChatId = chats[0].id;
      loadChat(currentChatId);
    }

    renderHistory();
  }

  function renderHistory() {
    if (!historyList) return;

    const chats = getChats();
    historyList.innerHTML = "";

    chats.forEach(chat => {
      const row = document.createElement("div");
      row.className = "history-row" + (chat.id === currentChatId ? " active" : "");

      const item = document.createElement("button");
      item.type = "button";
      item.className = "history-item";
      item.innerHTML = `<span class="chat-dot">☁</span><span class="history-title">${escapeHTMLForRexona(chat.title || "New Chat")}</span>`;
      item.addEventListener("click", () => loadChat(chat.id));

      const menuWrap = document.createElement("div");
      menuWrap.className = "history-menu-wrap";

      const menuBtn = document.createElement("button");
      menuBtn.type = "button";
      menuBtn.className = "history-menu-btn";
      menuBtn.title = "Chat options";
      menuBtn.innerHTML = "⋯";

      const menu = document.createElement("div");
      menu.className = "history-menu";
      menu.innerHTML = `
        <button type="button" class="history-menu-delete">🗑 Delete chat</button>
      `;

      menuBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        document.querySelectorAll(".history-menu.show").forEach(openMenu => {
          if (openMenu !== menu) openMenu.classList.remove("show");
        });
        menu.classList.toggle("show");
      });

      menu.querySelector(".history-menu-delete").addEventListener("click", (event) => {
        event.stopPropagation();
        menu.classList.remove("show");
        requestDeleteChat(chat.id);
      });

      menuWrap.appendChild(menuBtn);
      menuWrap.appendChild(menu);

      row.appendChild(item);
      row.appendChild(menuWrap);
      historyList.appendChild(row);
    });
  }

  function loadChat(id) {
    const chat = getChats().find(item => item.id === id);
    if (!chat) return;

    currentChatId = id;
    chatTitle.textContent = chat.title || "New Chat";
    messagesDiv.innerHTML = "";

    chat.messages.forEach(msg => {
      originalRexonaAddMessage(msg.text, msg.isUser, msg.isHTML);
    });

    renderHistory();
  }

  function saveMessageToCurrentChat(text, isUser, isHTML = false) {
    if (!currentChatId || String(text).includes("REXONA is thinking")) return;

    const chat = getCurrentChat();
    if (!chat) return;

    chat.messages.push({ text, isUser, isHTML, time: new Date().toISOString() });

    if (isUser && chat.title === "New Chat") {
      chat.title = String(text).length > 26 ? String(text).slice(0, 26) + "..." : String(text);
      chatTitle.textContent = chat.title;
    }

    updateChat(chat);
    renderHistory();
  }

  // Wrap your existing addMessage function so history works without changing your API.
  const originalRexonaAddMessage = window.addMessage || addMessage;

  window.addMessage = function (text, isUser, isHTML = false) {
    originalRexonaAddMessage(text, isUser, isHTML);
    saveMessageToCurrentChat(text, isUser, isHTML);
  };

  // Also replace the function name in this scope for sendMessage(), because your original sendMessage calls addMessage directly.
  try {
    addMessage = window.addMessage;
  } catch (e) {}

  switchAuthBtn?.addEventListener("click", () => {
    isSignIn = !isSignIn;
  
  let pendingDeleteChatId = null;
  let lastDeletedChat = null;
  let undoTimer = null;

  const deleteChatModal = document.getElementById("deleteChatModal");
  const deleteChatText = document.getElementById("deleteChatText");
  const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");
  const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
  const deleteToast = document.getElementById("deleteToast");
  const undoDeleteBtn = document.getElementById("undoDeleteBtn");

  function requestDeleteChat(chatId) {
    const chat = getChats().find(item => item.id === chatId);
    if (!chat) return;

    pendingDeleteChatId = chatId;
    if (deleteChatText) {
      deleteChatText.textContent = `Delete "${chat.title || "New Chat"}"? You can undo immediately after deleting.`;
    }

    if (deleteChatModal) {
      deleteChatModal.classList.add("show");
    }
  }

  function closeDeleteModal() {
    pendingDeleteChatId = null;
    if (deleteChatModal) {
      deleteChatModal.classList.remove("show");
    }
  }

  function deletePendingChat() {
    if (!pendingDeleteChatId) return;

    const chats = getChats();
    const chatIndex = chats.findIndex(item => item.id === pendingDeleteChatId);
    if (chatIndex === -1) {
      closeDeleteModal();
      return;
    }

    lastDeletedChat = {
      chat: chats[chatIndex],
      index: chatIndex
    };

    const remainingChats = chats.filter(item => item.id !== pendingDeleteChatId);
    saveChats(remainingChats);

    if (pendingDeleteChatId === currentChatId) {
      if (remainingChats.length === 0) {
        createChat("New Chat");
      } else {
        const nextChat = remainingChats[Math.min(chatIndex, remainingChats.length - 1)];
        currentChatId = nextChat.id;
        loadChat(currentChatId);
      }
    } else {
      renderHistory();
    }

    closeDeleteModal();
    showUndoToast();
  }

  function showUndoToast() {
    if (!deleteToast) return;

    deleteToast.classList.add("show");

    clearTimeout(undoTimer);
    undoTimer = setTimeout(() => {
      deleteToast.classList.remove("show");
      lastDeletedChat = null;
    }, 5000);
  }

  function undoDeleteChat() {
    if (!lastDeletedChat) return;

    const chats = getChats();
    const restoreIndex = Math.min(lastDeletedChat.index, chats.length);
    chats.splice(restoreIndex, 0, lastDeletedChat.chat);
    saveChats(chats);

    currentChatId = lastDeletedChat.chat.id;
    loadChat(currentChatId);

    lastDeletedChat = null;
    clearTimeout(undoTimer);

    if (deleteToast) {
      deleteToast.classList.remove("show");
    }
  }

  cancelDeleteBtn?.addEventListener("click", closeDeleteModal);
  confirmDeleteBtn?.addEventListener("click", deletePendingChat);
  undoDeleteBtn?.addEventListener("click", undoDeleteChat);

  deleteChatModal?.addEventListener("click", (event) => {
    if (event.target === deleteChatModal) {
      closeDeleteModal();
    }
  });

  document.addEventListener("click", () => {
    document.querySelectorAll(".history-menu.show").forEach(menu => {
      menu.classList.remove("show");
    });
  });

  showAuthMode();
  });

  authMainBtn?.addEventListener("click", () => {
    const name = displayNameInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value.trim();

    if (!email || !email.includes("@")) {
      alert("Enter a valid email.");
      return;
    }

    if (!password || password.length < 6) {
      alert("Password must be at least 6 characters.");
      return;
    }

    const users = getUsers();

    if (isSignIn) {
      if (!users[email] || users[email].password !== password) {
        alert("Wrong email or password.");
        return;
      }

      openApp(users[email]);
      return;
    }

    if (!name) {
      alert("Enter your display name.");
      return;
    }

    if (users[email]) {
      alert("Account already exists. Sign in instead.");
      return;
    }

    const user = { name, email, password, guest: false };
    users[email] = user;
    saveUsers(users);
    openApp(user);
  });

  guestBtn?.addEventListener("click", () => {
    openApp({
      name: "Guest",
      email: "guest",
      password: "",
      guest: true
    });
  });

  logoutBtn?.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_SESSION);
    location.reload();
  });

  newChatBtn?.addEventListener("click", () => {
    createChat("New Chat");
  });

  clearChatBtn?.addEventListener("click", () => {
    if (!currentChatId) return;
    requestDeleteChat(currentChatId);
  });

  clearChatBtn?.addEventListener("dblclick", () => {
    const okay = confirm("Delete ALL chat history for this user?");
    if (!okay) return;

    saveChats([]);
    createChat("New Chat");
  });

  exportBtn?.addEventListener("click", () => {
    const chat = getCurrentChat();
    if (!chat) return;

    const content = chat.messages
      .map(m => `${m.isUser ? "USER" : "AI"}: ${stripHTMLForRexona(m.text)}`)
      .join("\n\n");

    const blob = new Blob([content], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = (chat.title || "rexona-chat") + ".txt";
    link.click();
  });

  voiceBtn?.addEventListener("click", () => {
    const lastMessage = messagesDiv.querySelector(".message.ai:last-child .message-content");
    if (lastMessage && typeof speakText === "function") {
      speakText(lastMessage.innerHTML);
    }
  });

  stopBtn?.addEventListener("click", () => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  });

  themeToggleBtn?.addEventListener("click", () => {
    themePanel.classList.add("show");
  });

  closeThemeBtn?.addEventListener("click", () => {
    themePanel.classList.remove("show");
  });

  themeCards.forEach(card => {
    card.addEventListener("click", () => {
      setTheme(card.dataset.theme);
    });
  });

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(STORAGE_THEME, theme);

    themeCards.forEach(card => {
      card.classList.toggle("active", card.dataset.theme === theme);
    });

    if (themeToggleBtn) {
      themeToggleBtn.textContent = "🎨 " + theme.charAt(0).toUpperCase() + theme.slice(1);
    }
  }

  function escapeHTMLForRexona(str) {
    return String(str).replace(/[&<>"']/g, m => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    }[m]));
  }

  function stripHTMLForRexona(str) {
    return String(str).replace(/<[^>]*>/g, "");
  }

  showAuthMode();
  setTheme(localStorage.getItem(STORAGE_THEME) || "midnight");

  if (currentUser) {
    openApp(currentUser);
  }
})();


/* ==========================================================
   DELETE CHAT FIX - API UNCHANGED
   This fixes the history three-dot delete and Clear button.
   It does not touch getAIResponse(), apiKeyInput, or fetch API.
   ========================================================== */
(function () {
  const historyList = document.getElementById("historyList");
  const clearChatBtn = document.getElementById("clearChatBtn");
  const newChatBtn = document.getElementById("newChatBtn");
  const messagesDivFix = document.getElementById("messages");
  const chatTitleFix = document.getElementById("chatTitle");

  const deleteChatModal = document.getElementById("deleteChatModal");
  const deleteChatText = document.getElementById("deleteChatText");
  const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");
  const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
  const deleteToast = document.getElementById("deleteToast");
  const undoDeleteBtn = document.getElementById("undoDeleteBtn");

  let pendingDeleteChatIdFix = null;
  let lastDeletedChatFix = null;
  let undoTimerFix = null;

  function getCurrentUserForDelete() {
    return JSON.parse(localStorage.getItem("rexona_session")) || {
      name: "Guest",
      email: "guest",
      guest: true
    };
  }

  function getDeleteUserKey() {
    const user = getCurrentUserForDelete();
    return user.email || "guest";
  }

  function chatsKeyFix() {
    return "rexona_chats_" + getDeleteUserKey();
  }

  function getChatsFix() {
    return JSON.parse(localStorage.getItem(chatsKeyFix())) || [];
  }

  function saveChatsFix(chats) {
    localStorage.setItem(chatsKeyFix(), JSON.stringify(chats));
  }

  function getActiveChatIdFix() {
    return localStorage.getItem("rexona_active_chat_" + getDeleteUserKey());
  }

  function setActiveChatIdFix(id) {
    localStorage.setItem("rexona_active_chat_" + getDeleteUserKey(), id);
  }

  function makeFreshChatFix() {
    const chat = {
      id: Date.now().toString(),
      title: "New Chat",
      messages: [],
      createdAt: new Date().toISOString()
    };

    saveChatsFix([chat]);
    setActiveChatIdFix(chat.id);
    renderChatFix(chat);
    renderHistoryFix();
  }

  function renderChatFix(chat) {
    if (!chat) return;

    if (chatTitleFix) chatTitleFix.textContent = chat.title || "New Chat";
    if (messagesDivFix) messagesDivFix.innerHTML = "";

    (chat.messages || []).forEach(msg => {
      const row = document.createElement("div");
      row.className = "message " + (msg.isUser ? "user" : "ai");

      const avatar = document.createElement("div");
      avatar.className = "avatar " + (msg.isUser ? "user" : "ai");
      avatar.textContent = msg.isUser ? "G" : "AI";

      const wrap = document.createElement("div");
      const bubble = document.createElement("div");
      bubble.className = "message-content";
      if (msg.isHTML) {
        bubble.innerHTML = msg.text;
      } else {
        bubble.textContent = msg.text;
      }

      const actions = document.createElement("div");
      actions.className = "message-actions";

      const copy = document.createElement("button");
      copy.className = "copy-btn";
      copy.type = "button";
      copy.textContent = "Copy";
      copy.addEventListener("click", () => {
        navigator.clipboard.writeText(String(msg.text).replace(/<[^>]*>/g, ""));
      });

      actions.appendChild(copy);
      wrap.appendChild(bubble);
      wrap.appendChild(actions);

      if (msg.isUser) {
        row.appendChild(wrap);
        row.appendChild(avatar);
      } else {
        row.appendChild(avatar);
        row.appendChild(wrap);
      }

      messagesDivFix.appendChild(row);
    });

    messagesDivFix.scrollTop = messagesDivFix.scrollHeight;
  }

  function openChatFix(chatId) {
    const chat = getChatsFix().find(c => c.id === chatId);
    if (!chat) return;

    setActiveChatIdFix(chatId);
    renderChatFix(chat);
    renderHistoryFix();
  }

  function renderHistoryFix() {
    if (!historyList) return;

    const chats = getChatsFix();
    let activeId = getActiveChatIdFix();

    if (!activeId && chats[0]) {
      activeId = chats[0].id;
      setActiveChatIdFix(activeId);
    }

    historyList.innerHTML = "";

    chats.forEach(chat => {
      const row = document.createElement("div");
      row.className = "history-row" + (chat.id === activeId ? " active" : "");

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "history-item";
      openBtn.innerHTML = `<span class="chat-dot">☁</span><span class="history-title">${escapeHTMLFix(chat.title || "New Chat")}</span>`;
      openBtn.addEventListener("click", () => openChatFix(chat.id));

      const menuWrap = document.createElement("div");
      menuWrap.className = "history-menu-wrap";

      const menuBtn = document.createElement("button");
      menuBtn.type = "button";
      menuBtn.className = "history-menu-btn";
      menuBtn.title = "Chat options";
      menuBtn.innerHTML = "⋯";

      const menu = document.createElement("div");
      menu.className = "history-menu";

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "history-menu-delete";
      deleteBtn.textContent = "🗑 Delete chat";

      menuBtn.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();

        document.querySelectorAll(".history-menu.show").forEach(m => {
          if (m !== menu) m.classList.remove("show");
        });

        menu.classList.toggle("show");
      });

      deleteBtn.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        menu.classList.remove("show");
        askDeleteFix(chat.id);
      });

      menu.appendChild(deleteBtn);
      menuWrap.appendChild(menuBtn);
      menuWrap.appendChild(menu);

      row.appendChild(openBtn);
      row.appendChild(menuWrap);

      historyList.appendChild(row);
    });
  }

  function askDeleteFix(chatId) {
    const chat = getChatsFix().find(c => c.id === chatId);
    if (!chat) return;

    pendingDeleteChatIdFix = chatId;

    if (deleteChatText) {
      deleteChatText.textContent = `Delete "${chat.title || "New Chat"}"? You can undo immediately after deleting.`;
    }

    if (deleteChatModal) {
      deleteChatModal.classList.add("show");
    } else {
      deleteChatNowFix();
    }
  }

  function closeDeleteFix() {
    pendingDeleteChatIdFix = null;
    if (deleteChatModal) deleteChatModal.classList.remove("show");
  }

  function deleteChatNowFix() {
    if (!pendingDeleteChatIdFix) return;

    const chats = getChatsFix();
    const index = chats.findIndex(c => c.id === pendingDeleteChatIdFix);

    if (index === -1) {
      closeDeleteFix();
      return;
    }

    lastDeletedChatFix = {
      chat: chats[index],
      index
    };

    const remaining = chats.filter(c => c.id !== pendingDeleteChatIdFix);
    saveChatsFix(remaining);

    const activeId = getActiveChatIdFix();

    if (remaining.length === 0) {
      closeDeleteFix();
      makeFreshChatFix();
      showUndoFix();
      return;
    }

    if (pendingDeleteChatIdFix === activeId) {
      const next = remaining[Math.min(index, remaining.length - 1)];
      setActiveChatIdFix(next.id);
      renderChatFix(next);
    }

    closeDeleteFix();
    renderHistoryFix();
    showUndoFix();
  }

  function showUndoFix() {
    if (!deleteToast) return;

    deleteToast.classList.add("show");

    clearTimeout(undoTimerFix);
    undoTimerFix = setTimeout(() => {
      deleteToast.classList.remove("show");
      lastDeletedChatFix = null;
    }, 5000);
  }

  function undoDeleteFix() {
    if (!lastDeletedChatFix) return;

    const chats = getChatsFix();
    chats.splice(Math.min(lastDeletedChatFix.index, chats.length), 0, lastDeletedChatFix.chat);
    saveChatsFix(chats);

    setActiveChatIdFix(lastDeletedChatFix.chat.id);
    renderChatFix(lastDeletedChatFix.chat);
    renderHistoryFix();

    lastDeletedChatFix = null;
    clearTimeout(undoTimerFix);

    if (deleteToast) deleteToast.classList.remove("show");
  }

  function escapeHTMLFix(str) {
    return String(str).replace(/[&<>"']/g, m => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    }[m]));
  }

  // Use capturing so this fixed delete wins even if older listeners exist.
  clearChatBtn?.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();

    let activeId = getActiveChatIdFix();
    const chats = getChatsFix();

    if (!activeId && chats[0]) {
      activeId = chats[0].id;
      setActiveChatIdFix(activeId);
    }

    if (activeId) askDeleteFix(activeId);
  }, true);

  newChatBtn?.addEventListener("click", () => {
    setTimeout(() => {
      const chats = getChatsFix();
      if (chats[0]) {
        setActiveChatIdFix(chats[0].id);
        renderHistoryFix();
      }
    }, 50);
  });

  cancelDeleteBtn?.addEventListener("click", (event) => {
    event.preventDefault();
    closeDeleteFix();
  });

  confirmDeleteBtn?.addEventListener("click", (event) => {
    event.preventDefault();
    deleteChatNowFix();
  });

  undoDeleteBtn?.addEventListener("click", (event) => {
    event.preventDefault();
    undoDeleteFix();
  });

  deleteChatModal?.addEventListener("click", (event) => {
    if (event.target === deleteChatModal) closeDeleteFix();
  });

  document.addEventListener("click", () => {
    document.querySelectorAll(".history-menu.show").forEach(menu => {
      menu.classList.remove("show");
    });
  });

  // Initial fix render after app opens
  setTimeout(() => {
    const chats = getChatsFix();
    const activeId = getActiveChatIdFix();

    if (chats.length > 0) {
      const target = chats.find(c => c.id === activeId) || chats[0];
      setActiveChatIdFix(target.id);
      renderChatFix(target);
    }

    renderHistoryFix();
  }, 250);
})();






// =====================================================
// UX IMPROVEMENTS
// =====================================================
(function () {
  const input = document.getElementById("messageInput");
  const send = document.getElementById("sendBtn");

  if (input) {
    input.addEventListener("input", () => {
      if (send) send.disabled = input.value.trim().length === 0;
    });

    if (send) send.disabled = input.value.trim().length === 0;
  }

  if (send) {
    send.addEventListener("click", () => {
      if (input && input.value.trim()) {
        rexonaSetStatus("Thinking", "thinking");
      }
    }, true);
  }

  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      input?.focus();
      rexonaNotify("Type your message", "info");
    }
  });

  window.addEventListener("online", () => rexonaNotify("You are back online", "success"));
  window.addEventListener("offline", () => rexonaNotify("You are offline. Local fallback may still work.", "warning"));

  setTimeout(() => {
    rexonaSetStatus(rexonaHasApiKey() ? "API Ready" : "Local Mode", rexonaHasApiKey() ? "ready" : "local");
  }, 500);
})();



// =====================================================
// API RESPONSE WRAPPER
// =====================================================
(function () {
  if (typeof getAIResponse !== "function" || window.__rexonaApiWrapped) return;
  window.__rexonaApiWrapped = true;

  const originalGetAIResponse = getAIResponse;

  getAIResponse = async function (query) {
    rexonaSetStatus(rexonaHasApiKey() ? "API Thinking" : "Local Thinking", "thinking");

    try {
      const reply = await originalGetAIResponse(query);
      rexonaSetStatus(rexonaHasApiKey() ? "API Ready" : "Local Mode", rexonaHasApiKey() ? "ready" : "local");
      return reply;
    } catch (error) {
      rexonaSetStatus("Error", "error");
      throw error;
    }
  };
})();
