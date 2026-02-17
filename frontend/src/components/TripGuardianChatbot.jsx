import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, ShieldCheck, Zap, CreditCard, Car, MapPin, Gift, Phone, AlertTriangle, Clock, Loader2 } from 'lucide-react';
import axios from 'axios';

const TripGuardianChatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            id: 1,
            text: "Hello! I am Trip Guardian AI 🚕✨. How can I assist you with your journey today?",
            sender: 'bot'
        }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [availableVehicles, setAvailableVehicles] = useState([]);
    const messagesEndRef = useRef(null);

    const apiBase = import.meta.env.VITE_API_BASE_URL ? `${import.meta.env.VITE_API_BASE_URL}/api` : 'http://localhost:5001/api';

    useEffect(() => {
        const fetchAvailability = async () => {
            try {
                const res = await axios.get(`${apiBase}/vehicles`, {
                    headers: { 'ngrok-skip-browser-warning': 'true' }
                });
                setAvailableVehicles(res.data || []);
            } catch (err) {
                console.error('Chatbot fetch error:', err);
            }
        };
        fetchAvailability();
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping, isOpen]);

    const suggestions = [
        { label: "🚗 Check Availability", query: "What cars are available right now?" },
        { label: "📍 Track Ride", query: "How do I track my ride?" },
        { label: "💰 Fares", query: "What are the rental rates?" },
        { label: "🎟️ Coupons", query: "Any promo codes?" },
    ];

    // --- KNOWLEDGE BASE ---
    const knowledgeBase = [
        // ... (rest of knowledgeBase remains the same)
        // 1. TRACKING
        {
            keywords: ['track', 'location', 'where is', 'map', 'live'],
            responses: [
                "📍 **Live Tracking Guide**\n\nIt's easy! Go to 'My Trips', select your active ride, and tap the **'Track Ride'** button. You'll see your cab moving on the map in real-time.",
                "To see where your driver is, just open your active trip in the dashboard and look for the 'Track' icon. 🗺️",
                "You can track your ride live from the 'My Trips' section. We also send a tracking link via SMS when the trip starts!"
            ]
        },
        // 2. SHARE LINK
        {
            keywords: ['link', 'share', 'family', 'wife', 'husband', 'friend'],
            responses: [
                "🔗 **Safety Feature**\n\nYes! You can share your live tracking link with anyone. The link is sent to your phone via SMS. Forward it to your family so they can watch your trip.",
                "Sharing is caring (and safe)! 🛡️ Look for the 'Share Ride' button or just forward the SMS link we sent you."
            ]
        },
        // 3. BOOKING & MODIFICATION
        {
            keywords: ['change', 'modify', 'update time', 'reschedule'],
            responses: [
                "To reschedule a booking, please cancel the current one and book again, or contact our support team at **+91 98765 43210** for urgent changes.",
                "📅 **Modifying Trips**\n\nCurrently, you can't edit a confirmed booking directly. Please contact support to adjust timings!"
            ]
        },
        // 4. CANCELLATION
        {
            keywords: ['cancel', 'refund', 'money back'],
            responses: [
                "❌ **Cancellation Policy**\n\n• > 2 hours before: **Free Cancellation**\n• < 2 hours: **50% Fee**\n• No-Show: **No Refund**\n\nRefunds are processed within 5-7 business days.",
                "Sad to see you cancel! 😔 You can do it from the 'My Trips' tab. If you cancel early enough, there's no fee!"
            ]
        },
        // 5. PRICING
        {
            keywords: ['price', 'fare', 'cost', 'expensive', 'rate', 'bill'],
            responses: [
                "💰 **Pricing Breakdown**\n\n• **Base Fare**: Fixed daily rate\n• **Km Charge**: Based on distance (includes fuel!)\n• **Driver**: ₹500/day (optional)\n\nWe believe in 100% transparency—no hidden fees!",
                "Our rates depend on the car you choose. Economy starts at ~₹1500/day, while SUVs are higher. Check the **Rate Card** on your dashboard for the full list."
            ]
        },
        // 6. LOST & FOUND
        {
            keywords: ['lost', 'forgot', 'item', 'wallet', 'phone', 'bag'],
            responses: [
                "😟 **Lost Item Reporting**\n\nPlease contact our 24/7 Lost & Found team immediately:\n\n📞 **Helpline**: +91 98765 43210\n📧 **Email**: support@tripguardian.ai\n\nWe will help coordinate with your driver to retrieve your item.",
                "Don't worry! We can help you find it. 🕵️‍♂️\n\n**24/7 Support Contact:**\nCall: **+91 98765 43210**\nEmail: **support@tripguardian.ai**\n\nPlease have your Booking ID ready."
            ]
        },
        // 7. PROMOS
        {
            keywords: ['promo', 'code', 'coupon', 'discount', 'offer', 'deal'],
            responses: [
                "🎉 **Current Offers**\n\nUse code **FIRSTRIDE** for 10% off your first booking!\n\nAlso check the 'Offers' section in the app for seasonal deals.",
                "Looking for a deal? Try **WEEKEND20** for flat ₹200 off on weekend trips! 🎁"
            ]
        },
        // 8. SAFETY
        {
            keywords: ['safe', 'emergency', 'help', 'sos', 'danger', 'scared'],
            responses: [
                "🚨 **EMERGENCY PROTOCOL**\n\n1. **Call 112** if you are in immediate danger.\n2. Tap the **SOS** button in the app.\n3. Our Safety Team monitors all rides. We are with you!",
                "Your safety is our #1 priority. 🛡️ Please share your live link with family and contact us immediately if anything feels wrong."
            ]
        },
        // 9. DRIVER INFO
        {
            keywords: ['driver', 'who', 'photo', 'number', 'details'],
            responses: [
                "👨‍✈️ **Driver Details**\n\nWe send you the Driver's Name, Photo, Car Number, and Phone Number via SMS **30 minutes** before pickup. All drivers are police-verified.",
                "You'll get a text with your pilot's details soon! 🚙 Typically 30 mins before your trip starts."
            ]
        },
        // 10. APP ISSUES
        {
            keywords: ['bug', 'crash', 'not working', 'error', 'slow'],
            responses: [
                "Oops! 🐛 Sorry about that. Please try refreshing the page. If it persists, email a screenshot to **tech@tripguardian.ai**.",
                "Technology can be tricky! 🤖 Try clearing your browser cache or logging out and back in."
            ]
        },
        // 11. GREETINGS
        {
            keywords: ['hi', 'hello', 'hey', 'good morning', 'good evening'],
            responses: [
                "Hello! 👋 Ready for your next adventure?",
                "Hi there! How can Trip Guardian help you today? 🚕",
                "Greetings! I'm here to ensure your journey is smooth. What do you need?"
            ]
        }
    ];

    const getRandomResponse = (responses) => {
        return responses[Math.floor(Math.random() * responses.length)];
    };

    const generateResponse = (text) => {
        const lowerText = text.toLowerCase();

        // 12. VEHICLE AVAILABILITY ANALYZER
        if (lowerText.includes('available') || lowerText.includes('car') || lowerText.includes('vehicle') || lowerText.includes('suv') || lowerText.includes('sedan')) {
            if (availableVehicles.length === 0) {
                return "Checking our hangars... 🛸 Currently, all our primary fleet units are booked or in maintenance. Please check back in a few minutes as trips conclude!";
            }

            // Check for specific model mentions
            const mentionedModel = availableVehicles.find(v => lowerText.includes(v.model.toLowerCase()));
            if (mentionedModel) {
                return `✅ **Availability Confirmed!**\n\nThe **${mentionedModel.model}** (${mentionedModel.type}) is ready for booking! It features ${mentionedModel.features?.slice(0, 2).join(', ')} and starts at ₹${mentionedModel.pricePerDay}/day.\n\nWould you like me to take you to the booking page?`;
            }

            // General list of available cars
            const models = [...new Set(availableVehicles.map(v => v.model))].slice(0, 5);
            return `🚙 **Fleet Status: Ready for Boarding**\n\nWe have several vehicles ready right now, including:\n• ${models.join('\n• ')}\n\nWhat kind of car are you looking for? (SUV, Sedan, Economy)`;
        }

        // 13. STATUS UNDEFINED / NOT SHOWING
        if (lowerText.includes('undefined') || lowerText.includes('status not showing') || lowerText.includes('no status') || lowerText.includes('blank status')) {
            return "⚠️ **Status Not Available?**\n\nThis usually happens for three reasons:\n1. **Trip Hasn't Started**: The driver hasn't tapped 'Start Trip' yet.\n2. **GPS Offline**: The driver's device lost signal temporarily.\n3. **System Sync**: A quick refresh often fixes it.\n\nPlease try refreshing the page. If it stays 'Undefined' for >5 mins, call the driver.";
        }

        // 14. HELP MENU
        if (lowerText.includes('help') || lowerText.includes('options') || lowerText.includes('menu')) {
            return "Here are some things I can help with:\n\n• **Check Availability**: 'What cars are available?'\n• **Track Ride**: 'Where is my cab?'\n• **Status Issues**: 'Status is undefined'\n• **Fares**: 'Explain pricing'\n\nJust type what you need!";
        }

        // Check Knowledge Base
        for (const category of knowledgeBase) {
            if (category.keywords.some(k => lowerText.includes(k))) {
                return getRandomResponse(category.responses);
            }
        }

        // Fallback
        const fallbacks = [
            "I'm deeply trained on Taxis 🚕, but that question stumped me! Could you rephrase it? Try asking about **bookings**, **availability**, or **fares**.",
            "I'm still learning! 🧠 I can help you check **car availability**, track rides, or find lost items. What shall we discuss?",
            "Hmm, I'm not sure about that one. 🤔 You might want to call our human support team at +91 98765 43210."
        ];
        return getRandomResponse(fallbacks);
    };

    const handleSend = async (textOverride = null) => {
        const textToSend = textOverride || input;
        if (!textToSend.trim()) return;

        const userMessage = { id: Date.now(), text: textToSend, sender: 'user' };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsTyping(true);

        // Simulate realistic thinking time
        const delay = Math.floor(Math.random() * 700) + 800;

        setTimeout(() => {
            const botResponse = generateResponse(textToSend);
            setMessages(prev => [...prev, { id: Date.now() + 1, text: botResponse, sender: 'bot' }]);
            setIsTyping(false);
        }, delay);
    };

    return (
        <>
            {/* Floating Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-6 right-6 z-50 p-4 bg-yellow-400 text-black rounded-full shadow-2xl hover:bg-yellow-500 transition-transform hover:scale-110 active:scale-95 flex items-center justify-center group"
            >
                {isOpen ? (
                    <X className="w-6 h-6" />
                ) : (
                    <>
                        <MessageSquare className="w-6 h-6" />
                        <span className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 rounded-full animate-pulse border-2 border-white" />
                    </>
                )}
            </button>

            {/* Chat Window */}
            {isOpen && (
                <div className="fixed bottom-24 right-6 z-50 w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-300 flex flex-col h-[600px]">
                    {/* Header */}
                    <div className="bg-gray-900 p-4 flex items-center gap-3">
                        <div className="relative">
                            <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center border-2 border-yellow-200">
                                <ShieldCheck className="w-6 h-6 text-black" />
                            </div>
                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-900"></div>
                        </div>
                        <div>
                            <h3 className="text-white font-bold text-sm">Trip Guardian AI</h3>
                            <p className="text-gray-400 text-xs">Always here to help</p>
                        </div>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 scrollbar-thin scrollbar-thumb-gray-200">
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                <div
                                    className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed whitespace-pre-line shadow-sm ${msg.sender === 'user'
                                        ? 'bg-yellow-400 text-black rounded-tr-none font-medium'
                                        : 'bg-white text-gray-700 border border-gray-100 rounded-tl-none'
                                        }`}
                                >
                                    {msg.text}
                                </div>
                            </div>
                        ))}

                        {isTyping && (
                            <div className="flex justify-start">
                                <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm border border-gray-100 flex items-center gap-1.5 w-16 justify-center">
                                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" />
                                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-100" />
                                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-200" />
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Suggestion Chips */}
                    <div className="px-4 py-2 bg-gray-50 flex gap-2 overflow-x-auto scrollbar-none pb-3 border-b border-gray-50">
                        {suggestions.map((chip, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleSend(chip.query)}
                                className="flex-shrink-0 px-3 py-1.5 bg-white border border-gray-200 rounded-full text-xs font-bold text-gray-600 hover:bg-yellow-50 hover:border-yellow-200 hover:text-yellow-700 transition-colors whitespace-nowrap shadow-sm"
                            >
                                {chip.label}
                            </button>
                        ))}
                    </div>

                    {/* Input Area */}
                    <div className="p-4 bg-white">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                handleSend();
                            }}
                            className="flex items-center gap-2"
                        >
                            <input
                                type="text"
                                placeholder="Details, Fares, Lost items..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                className="flex-1 px-4 py-3 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400 text-sm font-medium transition-shadow"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim()}
                                className="p-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-gray-200"
                            >
                                <Send className="w-4 h-4" />
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default TripGuardianChatbot;
