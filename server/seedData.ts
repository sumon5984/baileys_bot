import { storage } from "./storage";

export async function seedPlugins() {
  const plugins = [
    {
      name: "auto-responder",
      displayName: "Auto Responder",
      description: "Automatically respond to common messages with predefined replies",
      category: "automation",
      version: "1.0.0",
      author: "WhatsApp Bot Platform",
      code: `// Auto Responder Plugin
const responses = {
  'hello': 'Hi there! How can I help you today?',
  'hi': 'Hello! Welcome to our service.',
  'help': 'I can help you with: orders, support, information. Just ask!',
  'thank you': 'You\'re welcome! Is there anything else I can help with?',
  'bye': 'Goodbye! Have a great day!',
  'hours': 'We\'re available 24/7 through this bot. For live support, contact us Mon-Fri 9AM-6PM.',
  'pricing': 'Please visit our website for current pricing information.',
  'contact': 'You can reach us at support@company.com or through this chat.',
};

context.sock.ev.on('messages.upsert', async (m) => {
  const msg = m.messages[0];
  if (!msg.key.fromMe && m.type === 'notify') {
    const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text;
    
    if (text) {
      const lowerText = text.toLowerCase().trim();
      
      for (const [trigger, response] of Object.entries(responses)) {
        if (lowerText.includes(trigger)) {
          await context.sock.sendMessage(msg.key.remoteJid!, { text: response });
          break;
        }
      }
    }
  }
});`,
      downloadCount: 1547,
      isActive: true,
    },
    {
      name: "lead-capture",
      displayName: "Lead Capture",
      description: "Capture and store customer leads with contact information",
      category: "marketing",
      version: "1.2.0",
      author: "WhatsApp Bot Platform",
      code: `// Lead Capture Plugin
const leads = [];

context.sock.ev.on('messages.upsert', async (m) => {
  const msg = m.messages[0];
  if (!msg.key.fromMe && m.type === 'notify') {
    const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text;
    const phone = msg.key.remoteJid?.replace('@s.whatsapp.net', '');
    
    if (text && text.toLowerCase().includes('interested')) {
      await context.sock.sendMessage(msg.key.remoteJid!, { 
        text: 'Great! I\'d love to help you. Could you please share:\n\n1. Your name\n2. Your email\n3. What specific service interests you?\n\nJust reply with the information and I\'ll get you set up!' 
      });
      
      leads.push({
        phone,
        timestamp: new Date(),
        status: 'interested',
        messages: [text]
      });
    } else if (text && text.includes('@') && leads.some(l => l.phone === phone)) {
      const lead = leads.find(l => l.phone === phone);
      lead.email = text.match(/[\\w._%+-]+@[\\w.-]+\\.[A-Za-z]{2,}/)?.[0];
      lead.status = 'qualified';
      
      await context.sock.sendMessage(msg.key.remoteJid!, { 
        text: 'Perfect! I\'ve captured your information. Our team will reach out to you within 24 hours. Is there anything specific you\'d like us to prepare for our conversation?' 
      });
    }
  }
});`,
      downloadCount: 892,
      isActive: true,
    },
    {
      name: "order-tracker",
      displayName: "Order Tracker",
      description: "Track customer orders and provide real-time updates",
      category: "ecommerce",
      version: "1.1.0",
      author: "WhatsApp Bot Platform",
      code: `// Order Tracker Plugin
const orders = {
  '123456': { status: 'shipped', tracking: 'TRK789', eta: '2 days' },
  '123457': { status: 'processing', tracking: null, eta: '3-5 days' },
  '123458': { status: 'delivered', tracking: 'TRK790', eta: 'delivered' },
};

context.sock.ev.on('messages.upsert', async (m) => {
  const msg = m.messages[0];
  if (!msg.key.fromMe && m.type === 'notify') {
    const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text;
    
    if (text) {
      const orderMatch = text.match(/\\b\\d{6}\\b/);
      
      if (orderMatch) {
        const orderNumber = orderMatch[0];
        const order = orders[orderNumber];
        
        if (order) {
          let statusMessage = \`📦 Order #\${orderNumber} Status: \${order.status.toUpperCase()}\\n\\n\`;
          
          switch (order.status) {
            case 'processing':
              statusMessage += '⏳ Your order is being prepared\\n';
              statusMessage += \`⏱️ Estimated shipping: \${order.eta}\`;
              break;
            case 'shipped':
              statusMessage += \`🚚 Your order has been shipped!\\n\`;
              statusMessage += \`📋 Tracking: \${order.tracking}\\n\`;
              statusMessage += \`📅 Expected delivery: \${order.eta}\`;
              break;
            case 'delivered':
              statusMessage += '✅ Your order has been delivered!\\n';
              statusMessage += 'Thank you for your business!';
              break;
          }
          
          await context.sock.sendMessage(msg.key.remoteJid!, { text: statusMessage });
        } else {
          await context.sock.sendMessage(msg.key.remoteJid!, { 
            text: 'Order number not found. Please check your order number and try again, or contact support for assistance.' 
          });
        }
      } else if (text.toLowerCase().includes('order') || text.toLowerCase().includes('track')) {
        await context.sock.sendMessage(msg.key.remoteJid!, { 
          text: '📦 Order Tracking\\n\\nTo track your order, please send me your 6-digit order number.\\n\\nExample: 123456' 
        });
      }
    }
  }
});`,
      downloadCount: 1203,
      isActive: true,
    },
    {
      name: "appointment-booking",
      displayName: "Appointment Booking",
      description: "Allow customers to book appointments through WhatsApp",
      category: "scheduling",
      version: "1.0.0",
      author: "WhatsApp Bot Platform",
      code: `// Appointment Booking Plugin
const availableSlots = {
  'monday': ['9:00 AM', '10:00 AM', '11:00 AM', '2:00 PM', '3:00 PM'],
  'tuesday': ['9:00 AM', '10:00 AM', '2:00 PM', '3:00 PM', '4:00 PM'],
  'wednesday': ['9:00 AM', '11:00 AM', '1:00 PM', '2:00 PM', '4:00 PM'],
  'thursday': ['10:00 AM', '11:00 AM', '1:00 PM', '3:00 PM', '4:00 PM'],
  'friday': ['9:00 AM', '10:00 AM', '11:00 AM', '2:00 PM', '3:00 PM'],
};

const bookings = [];

context.sock.ev.on('messages.upsert', async (m) => {
  const msg = m.messages[0];
  if (!msg.key.fromMe && m.type === 'notify') {
    const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text;
    const phone = msg.key.remoteJid?.replace('@s.whatsapp.net', '');
    
    if (text && (text.toLowerCase().includes('appointment') || text.toLowerCase().includes('book'))) {
      let response = '📅 **Appointment Booking**\\n\\n';
      response += 'I can help you schedule an appointment. Here are our available days:\\n\\n';
      
      Object.keys(availableSlots).forEach(day => {
        response += \`📌 **\${day.charAt(0).toUpperCase() + day.slice(1)}**: \${availableSlots[day].join(', ')}\\n\`;
      });
      
      response += '\\nReply with the day and time you prefer (e.g., "Monday 10:00 AM")';
      
      await context.sock.sendMessage(msg.key.remoteJid!, { text: response });
    } else if (text) {
      const dayMatch = text.toLowerCase().match(/(monday|tuesday|wednesday|thursday|friday)/);
      const timeMatch = text.match(/(\\d{1,2}:\\d{2} (?:AM|PM))/i);
      
      if (dayMatch && timeMatch) {
        const day = dayMatch[1];
        const time = timeMatch[1];
        
        if (availableSlots[day] && availableSlots[day].includes(time)) {
          bookings.push({
            phone,
            day,
            time,
            timestamp: new Date(),
            confirmed: true
          });
          
          // Remove the slot from available slots
          availableSlots[day] = availableSlots[day].filter(slot => slot !== time);
          
          await context.sock.sendMessage(msg.key.remoteJid!, { 
            text: \`✅ **Appointment Confirmed!**\\n\\n📅 Day: \${day.charAt(0).toUpperCase() + day.slice(1)}\\n🕐 Time: \${time}\\n\\nWe'll send you a reminder 24 hours before your appointment. Thank you!\` 
          });
        } else {
          await context.sock.sendMessage(msg.key.remoteJid!, { 
            text: \`❌ Sorry, that slot is not available. Please choose from the available times or type "appointment" to see all available slots.\` 
          });
        }
      }
    }
  }
});`,
      downloadCount: 675,
      isActive: true,
    },
    {
      name: "survey-collector",
      displayName: "Survey Collector",
      description: "Collect customer feedback through interactive surveys",
      category: "analytics",
      version: "1.0.0",
      author: "WhatsApp Bot Platform",
      code: `// Survey Collector Plugin
const surveys = [];
const activeSurveys = {};

const surveyQuestions = [
  "How satisfied are you with our service? (1-5)",
  "What's the main reason for your rating?",
  "How likely are you to recommend us to a friend? (1-10)",
  "Any additional comments or suggestions?"
];

context.sock.ev.on('messages.upsert', async (m) => {
  const msg = m.messages[0];
  if (!msg.key.fromMe && m.type === 'notify') {
    const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text;
    const phone = msg.key.remoteJid?.replace('@s.whatsapp.net', '');
    
    if (text && text.toLowerCase().includes('feedback')) {
      activeSurveys[phone] = {
        currentQuestion: 0,
        answers: [],
        started: new Date()
      };
      
      await context.sock.sendMessage(msg.key.remoteJid!, { 
        text: \`📋 **Customer Feedback Survey**\\n\\nThank you for taking our quick survey! It will only take 2 minutes.\\n\\n**Question 1/4:**\\n\${surveyQuestions[0]}\` 
      });
    } else if (activeSurveys[phone] && text) {
      const survey = activeSurveys[phone];
      survey.answers.push(text);
      survey.currentQuestion++;
      
      if (survey.currentQuestion < surveyQuestions.length) {
        await context.sock.sendMessage(msg.key.remoteJid!, { 
          text: \`**Question \${survey.currentQuestion + 1}/4:**\\n\${surveyQuestions[survey.currentQuestion]}\` 
        });
      } else {
        // Survey complete
        surveys.push({
          phone,
          answers: survey.answers,
          completed: new Date(),
          rating: parseInt(survey.answers[0]) || 0,
          nps: parseInt(survey.answers[2]) || 0
        });
        
        delete activeSurveys[phone];
        
        await context.sock.sendMessage(msg.key.remoteJid!, { 
          text: '🎉 **Survey Complete!**\\n\\nThank you for your valuable feedback! Your responses help us improve our service.\\n\\nAs a token of our appreciation, you\'ll receive a 10% discount code via email within 24 hours.' 
        });
      }
    }
  }
});`,
      downloadCount: 389,
      isActive: true,
    },
    {
      name: "multi-language",
      displayName: "Multi-Language Support",
      description: "Detect and respond in multiple languages automatically",
      category: "localization",
      version: "1.0.0",
      author: "WhatsApp Bot Platform",
      code: `// Multi-Language Support Plugin
const translations = {
  greetings: {
    en: "Hello! How can I help you today?",
    es: "¡Hola! ¿Cómo puedo ayudarte hoy?",
    fr: "Bonjour! Comment puis-je vous aider aujourd'hui?",
    pt: "Olá! Como posso ajudá-lo hoje?",
    it: "Ciao! Come posso aiutarti oggi?"
  },
  help: {
    en: "I can help you with orders, support, and general questions.",
    es: "Puedo ayudarte con pedidos, soporte y preguntas generales.",
    fr: "Je peux vous aider avec les commandes, le support et les questions générales.",
    pt: "Posso ajudá-lo com pedidos, suporte e questões gerais.",
    it: "Posso aiutarti con ordini, supporto e domande generali."
  }
};

function detectLanguage(text) {
  const lowerText = text.toLowerCase();
  
  if (/hola|buenos días|buenas tardes|ayuda|gracias/.test(lowerText)) return 'es';
  if (/bonjour|salut|aide|merci|bonsoir/.test(lowerText)) return 'fr';
  if (/olá|oi|ajuda|obrigado|bom dia/.test(lowerText)) return 'pt';
  if (/ciao|buongiorno|aiuto|grazie|salve/.test(lowerText)) return 'it';
  
  return 'en'; // Default to English
}

context.sock.ev.on('messages.upsert', async (m) => {
  const msg = m.messages[0];
  if (!msg.key.fromMe && m.type === 'notify') {
    const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text;
    
    if (text) {
      const language = detectLanguage(text);
      const lowerText = text.toLowerCase();
      
      if (lowerText.includes('hello') || lowerText.includes('hi') || 
          lowerText.includes('hola') || lowerText.includes('bonjour') ||
          lowerText.includes('olá') || lowerText.includes('ciao')) {
        await context.sock.sendMessage(msg.key.remoteJid!, { 
          text: translations.greetings[language] 
        });
      } else if (lowerText.includes('help') || lowerText.includes('ayuda') ||
                 lowerText.includes('aide') || lowerText.includes('ajuda') ||
                 lowerText.includes('aiuto')) {
        await context.sock.sendMessage(msg.key.remoteJid!, { 
          text: translations.help[language] 
        });
      }
    }
  }
});`,
      downloadCount: 523,
      isActive: true,
    }
  ];

  console.log("Seeding plugins...");
  
  for (const plugin of plugins) {
    try {
      await storage.createPlugin(plugin);
      console.log(`Created plugin: ${plugin.displayName}`);
    } catch (error) {
      console.log(`Plugin ${plugin.displayName} might already exist`);
    }
  }
  
  console.log("Plugin seeding completed!");
}

// Auto-run if script is executed directly
seedPlugins().catch(console.error);