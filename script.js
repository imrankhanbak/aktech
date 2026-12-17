document.addEventListener('DOMContentLoaded', () => {
    // Analytics helper (fires cleanly if GA4 gtag is loaded)
    function trackEvent(eventName, params) {
        if (typeof window.gtag === 'function') {
            window.gtag('event', eventName, params || {});
        }
    }

    // Delegated click tracking for WhatsApp & Phone CTAs
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a');
        if (!link) return;
        const href = link.getAttribute('href') || '';
        if (href.includes('wa.me/14794325755')) {
            trackEvent('whatsapp_click', { region: 'international', page: window.location.pathname });
        } else if (href.includes('wa.me/923319059411')) {
            trackEvent('whatsapp_click', { region: 'pakistan', page: window.location.pathname });
        } else if (href.startsWith('tel:')) {
            trackEvent('phone_click', { number: href.replace('tel:', ''), page: window.location.pathname });
        }
    });

    // Navbar Scroll Effect
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    // Reveal elements on scroll using Intersection Observer
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                obs.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const serviceCards = document.querySelectorAll('.service-card');
    serviceCards.forEach((card, index) => {
        card.style.transitionDelay = `${Math.min(index, 6) * 0.08}s`;
        observer.observe(card);
    });

    // Stats Counter Animation
    const statItems = document.querySelectorAll('.stat-item');
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                const numberEl = entry.target.querySelector('.stat-number');
                if (numberEl && !numberEl.dataset.animated) {
                    numberEl.dataset.animated = 'true';
                    animateCounter(numberEl);
                }
                statsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    statItems.forEach((item, i) => {
        item.style.transitionDelay = `${i * 0.12}s`;
        statsObserver.observe(item);
    });

    function animateCounter(el) {
        const target = parseInt(el.dataset.target, 10);
        if (Number.isNaN(target)) return;
        const duration = 1600;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(eased * target);
            el.textContent = current;
            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                el.textContent = target;
            }
        }
        requestAnimationFrame(update);
    }

    // Case Studies Filter Tabs
    const filterBtns = document.querySelectorAll('.filter-btn');
    const caseCards = document.querySelectorAll('.case-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.filter;
            caseCards.forEach(card => {
                if (filter === 'all' || card.dataset.category === filter) {
                    card.classList.remove('hidden');
                    card.style.transitionDelay = '0s';
                } else {
                    card.classList.add('hidden');
                    card.style.transitionDelay = '0s';
                }
            });
        });
    });

    const caseCardEls = document.querySelectorAll('.case-card');
    const caseObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                caseObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    caseCardEls.forEach((card, i) => {
        card.style.transitionDelay = `${Math.min(i, 5) * 0.1}s`;
        caseObserver.observe(card);
    });

    // Global FAQ Accordion Handler (event delegation prevents duplicate listeners)
    document.addEventListener('click', (e) => {
        const questionBtn = e.target.closest('.faq-question');
        if (!questionBtn) return;
        const item = questionBtn.closest('.faq-item');
        if (!item) return;
        const container = item.parentElement;
        const isActive = item.classList.contains('active');
        if (container) {
            container.querySelectorAll('.faq-item.active').forEach(activeItem => {
                if (activeItem !== item) activeItem.classList.remove('active');
            });
        }
        item.classList.toggle('active', !isActive);
        questionBtn.setAttribute('aria-expanded', String(!isActive));
    });

    // Detect if visitor is likely in Pakistan based on timezone
    let isPakistanVisitor = false;
    try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
        isPakistanVisitor = tz === 'Asia/Karachi';
    } catch (_) {
        isPakistanVisitor = false;
    }

    // Dual Floating WhatsApp Widget (International +1 & Pakistan +92)
    const legacyFloat = document.querySelector('.whatsapp-float');
    if (legacyFloat && !document.querySelector('.wa-widget-container')) {
        const pageTitle = document.title.split('|')[0].trim() || 'AI Automation';
        const prefillMsg = encodeURIComponent(
            `Hi AK Technologies, I am reaching out from your website regarding ${pageTitle}.`
        );
        const intlUrl = `https://wa.me/14794325755?text=${prefillMsg}`;
        const pkUrl = `https://wa.me/923319059411?text=${prefillMsg}`;

        const widget = document.createElement('div');
        widget.className = 'wa-widget-container';
        widget.innerHTML = `
            <div class="wa-popover" id="wa-popover" role="dialog" aria-label="Choose WhatsApp Channel">
                <div class="wa-popover-header">
                    <div>
                        <h4>Chat on WhatsApp</h4>
                        <p>Choose your preferred region for instant reply</p>
                    </div>
                    <button type="button" class="wa-popover-close" aria-label="Close WhatsApp options">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
                <div class="wa-popover-list">
                    <a href="${intlUrl}" target="_blank" rel="noopener noreferrer" class="wa-option-card intl">
                        <div class="wa-option-icon"><i class="fa-brands fa-whatsapp"></i></div>
                        <div>
                            <span class="wa-option-title">International / Global</span>
                            <span class="wa-option-sub">USA &bull; UK &bull; UAE / GCC &bull; Remote</span>
                            <span class="wa-option-num">+1 (479) 432-5755</span>
                        </div>
                    </a>
                    <a href="${pkUrl}" target="_blank" rel="noopener noreferrer" class="wa-option-card pk">
                        <div class="wa-option-icon"><i class="fa-brands fa-whatsapp"></i></div>
                        <div>
                            <span class="wa-option-title">Pakistan Office</span>
                            <span class="wa-option-sub">Islamabad &bull; Lahore &bull; Karachi</span>
                            <span class="wa-option-num">+92 331 9059411</span>
                        </div>
                    </a>
                </div>
            </div>
            <button type="button" class="whatsapp-float" id="wa-float-trigger" aria-label="Chat on WhatsApp (International & Pakistan)" aria-expanded="false" aria-controls="wa-popover">
                <i class="fa-brands fa-whatsapp"></i>
            </button>
        `;

        legacyFloat.replaceWith(widget);

        const trigger = widget.querySelector('#wa-float-trigger');
        const popover = widget.querySelector('#wa-popover');
        const closeBtn = widget.querySelector('.wa-popover-close');

        function setPopover(open) {
            popover.classList.toggle('open', open);
            trigger.setAttribute('aria-expanded', String(open));
        }

        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            setPopover(!popover.classList.contains('open'));
        });

        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            setPopover(false);
        });

        document.addEventListener('click', (e) => {
            if (!widget.contains(e.target)) {
                setPopover(false);
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                setPopover(false);
            }
        });
    }

    // Contact Form Submission: Synchronous WhatsApp + FormSubmit Email Backup + Inline Fallback Banner
    const form = document.querySelector('.contact-form');
    if (form) {
        const submitBtn = form.querySelector('.submit-btn');
        const defaultBtnHtml = submitBtn ? submitBtn.innerHTML : 'Send &amp; Chat on WhatsApp <i class="fa-solid fa-arrow-right"></i>';

        // Auto-select region radio based on visitor timezone
        const defaultRegion = isPakistanVisitor ? 'pk' : 'intl';
        const regionRadio = form.querySelector(`input[name="wa_region"][value="${defaultRegion}"]`);
        if (regionRadio) regionRadio.checked = true;

        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const nameVal = (form.querySelector('#name')?.value || '').trim();
            const emailVal = (form.querySelector('#email')?.value || '').trim();
            const serviceVal = (form.querySelector('#service')?.value || '').trim();
            const messageVal = (form.querySelector('#message')?.value || '').trim();
            const selectedRegion = form.querySelector('input[name="wa_region"]:checked')?.value || defaultRegion;

            const waNumber = selectedRegion === 'pk' ? '923319059411' : '14794325755';
            const regionLabel = selectedRegion === 'pk' ? 'Pakistan (+92 331 9059411)' : 'International (+1 479-432-5755)';

            const lines = [
                'Hello AK Technologies, I would like to discuss a project.',
                '',
                `*Name:* ${nameVal}`,
                `*Email:* ${emailVal}`
            ];
            if (serviceVal) lines.push(`*Service:* ${serviceVal}`);
            lines.push(`*Message:* ${messageVal}`);

            const encodedMsg = encodeURIComponent(lines.join('\n'));
            const primaryWaUrl = `https://wa.me/${waNumber}?text=${encodedMsg}`;
            const intlWaUrl = `https://wa.me/14794325755?text=${encodedMsg}`;
            const pkWaUrl = `https://wa.me/923319059411?text=${encodedMsg}`;

            // 1. Open WhatsApp SYNCHRONOUSLY inside user gesture so popup blockers do not block it
            window.open(primaryWaUrl, '_blank', 'noopener,noreferrer');

            // 2. Fire reliable email backup via FormSubmit.co (keepalive survives tab navigation)
            fetch('https://formsubmit.co/ajax/ikkhanbak@gmail.com', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                keepalive: true,
                body: JSON.stringify({
                    name: nameVal,
                    email: emailVal,
                    service: serviceVal || 'General AI Automation Inquiry',
                    whatsapp_channel: regionLabel,
                    message: messageVal,
                    page_url: window.location.href,
                    _cc: 'support@aktechnologies.online',
                    _subject: `New Website Lead (${selectedRegion === 'pk' ? 'PK' : 'INTL'}): ${nameVal}`,
                    _template: 'table'
                })
            }).catch(() => {});

            trackEvent('lead_submit', {
                region: selectedRegion,
                service: serviceVal || 'general',
                page: window.location.pathname
            });

            // 3. Render inline clickable confirmation + fallback buttons
            let banner = form.querySelector('.form-success-banner');
            if (!banner) {
                banner = document.createElement('div');
                banner.className = 'form-success-banner';
                form.appendChild(banner);
            }
            banner.innerHTML = `
                <strong><i class="fa-solid fa-circle-check" style="color:#10b981;"></i> Request Prepared!</strong>
                <p>Your inquiry has been sent to our team and prepared for WhatsApp. If WhatsApp did not open automatically, click below:</p>
                <div class="form-success-actions">
                    <a href="${intlWaUrl}" target="_blank" rel="noopener noreferrer" class="wa-btn-intl">
                        <i class="fa-brands fa-whatsapp"></i> International WhatsApp (+1)
                    </a>
                    <a href="${pkWaUrl}" target="_blank" rel="noopener noreferrer" class="wa-btn-pk">
                        <i class="fa-brands fa-whatsapp"></i> Pakistan WhatsApp (+92)
                    </a>
                </div>
            `;

            if (submitBtn) {
                submitBtn.innerHTML = 'Sent &amp; Ready on WhatsApp <i class="fa-solid fa-check"></i>';
                submitBtn.style.background = '#10b981';
                submitBtn.style.borderColor = '#10b981';
                setTimeout(() => {
                    submitBtn.innerHTML = defaultBtnHtml;
                    submitBtn.style.background = '';
                    submitBtn.style.borderColor = '';
                }, 4000);
            }

            form.reset();
            const restoreRadio = form.querySelector(`input[name="wa_region"][value="${selectedRegion}"]`);
            if (restoreRadio) restoreRadio.checked = true;
        });
    }

    // Mobile menu toggle
    window.toggleMobileMenu = function () {
        const overlay = document.getElementById('mobile-overlay');
        if (overlay) {
            overlay.classList.toggle('active');
            document.body.style.overflow = overlay.classList.contains('active') ? 'hidden' : '';
        }
    };

    // Interactive AI Chatbot Demo
    const initialDemoMessages = [
        { from: 'bot', text: "Hi! I'm your AI Sales Assistant. I help businesses in Pakistan, UAE, UK & USA turn conversations into qualified leads automatically." },
        { from: 'bot', text: "What would you like to automate today? More leads? Faster follow-ups? Or 24/7 WhatsApp support?" }
    ];

    const demoResponses = {
        default: [
            "Our AI systems handle lead qualification, WhatsApp replies, and CRM updates 24/7. Would you like to book a free AI audit?",
            "Businesses in Lahore, Islamabad, Dubai & the US use this exact workflow to reply in seconds instead of hours.",
            "Our AI Lead Generation + WhatsApp automation works around the clock. Reach out on +1 (479) 432-5755 or +92 331 9059411 for a live demo!"
        ],
        lead: [
            "Our AI Lead Generation System captures & qualifies leads instantly on your website and WhatsApp before syncing directly to your CRM.",
            "Want to see how smart intake funnels filter unqualified inquiries and book high-intent calls? Click Book Free AI Audit!"
        ],
        follow: [
            "AI Sales Automation sends personalized multi-channel follow-ups automatically via WhatsApp and email so no deal goes cold.",
            "Our clients cut lead response time by up to 90% and eliminate manual CRM data entry."
        ],
        whatsapp: [
            "WhatsApp Business API automation is our core specialty: instant AI replies, lead qualification, and appointment booking.",
            "You can test our team directly via International WhatsApp (+1 479-432-5755) or Pakistan WhatsApp (+92 331 9059411)."
        ],
        price: [
            "Starter WhatsApp & Website AI Chatbots start from $500 (PKR 85,000), while full n8n/Make CRM & multi-agent systems are custom-scoped.",
            "Check our AI Automation Cost & ROI Guide or message us on WhatsApp for an exact quote within 24 hours."
        ],
        hello: [
            "Hello! Ready to automate your sales, WhatsApp support, and repetitive workflows?",
            "Hi there! Ask me about WhatsApp automation, website AI chatbots, pricing, or lead generation."
        ]
    };

    function addDemoMessage(from, text) {
        const container = document.getElementById('demo-chat-messages');
        if (!container) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${from}`;

        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'chat-avatar';
        avatarDiv.innerHTML = from === 'bot' ? '<i class="fa-solid fa-robot"></i>' : '<i class="fa-solid fa-user"></i>';

        const bubbleDiv = document.createElement('div');
        bubbleDiv.className = 'chat-bubble';
        bubbleDiv.textContent = text;

        messageDiv.appendChild(avatarDiv);
        messageDiv.appendChild(bubbleDiv);

        container.appendChild(messageDiv);
        container.scrollTop = container.scrollHeight;
    }

    function showTypingIndicator() {
        const container = document.getElementById('demo-chat-messages');
        if (!container) return;

        const indicatorDiv = document.createElement('div');
        indicatorDiv.id = 'typing-indicator';
        indicatorDiv.className = 'chat-message bot';

        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'chat-avatar';
        avatarDiv.innerHTML = '<i class="fa-solid fa-robot"></i>';

        const bubbleDiv = document.createElement('div');
        bubbleDiv.className = 'chat-bubble';
        bubbleDiv.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';

        indicatorDiv.appendChild(avatarDiv);
        indicatorDiv.appendChild(bubbleDiv);

        container.appendChild(indicatorDiv);
        container.scrollTop = container.scrollHeight;
    }

    function removeTypingIndicator() {
        const typing = document.getElementById('typing-indicator');
        if (typing) typing.remove();
    }

    function getBotResponse(userText) {
        const lower = userText.toLowerCase();
        if (lower.includes('lead') || lower.includes('customer') || lower.includes('client')) {
            return demoResponses.lead[Math.floor(Math.random() * demoResponses.lead.length)];
        }
        if (lower.includes('follow') || lower.includes('nurture')) {
            return demoResponses.follow[Math.floor(Math.random() * demoResponses.follow.length)];
        }
        if (lower.includes('whatsapp') || lower.includes('chat') || lower.includes('bot')) {
            return demoResponses.whatsapp[Math.floor(Math.random() * demoResponses.whatsapp.length)];
        }
        if (lower.includes('price') || lower.includes('cost') || lower.includes('package') || lower.includes('fee')) {
            return demoResponses.price[Math.floor(Math.random() * demoResponses.price.length)];
        }
        if (lower.includes('hi') || lower.includes('hello') || lower.includes('hey')) {
            return demoResponses.hello[Math.floor(Math.random() * demoResponses.hello.length)];
        }
        return demoResponses.default[Math.floor(Math.random() * demoResponses.default.length)];
    }

    window.sendDemoMessage = function () {
        const input = document.getElementById('demo-chat-input');
        if (!input) return;
        const text = input.value.trim();
        if (!text) return;

        addDemoMessage('user', text);
        input.value = '';

        showTypingIndicator();
        setTimeout(() => {
            removeTypingIndicator();
            const response = getBotResponse(text);
            addDemoMessage('bot', response);
        }, 900 + Math.random() * 600);
    };

    window.resetDemoChat = function () {
        const container = document.getElementById('demo-chat-messages');
        if (!container) return;
        container.innerHTML = '';
        initialDemoMessages.forEach(msg => addDemoMessage(msg.from, msg.text));
    };

    if (document.getElementById('demo-chat-messages')) {
        window.resetDemoChat();
    }
});
