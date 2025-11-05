document.addEventListener('DOMContentLoaded', function() {
    const currentDate = new Date();
    let currentView = 'week';
    let selectedDate = new Date();
    
    // Theme management
    const themeToggle = document.getElementById('theme-toggle');
    const sunIcon = themeToggle.querySelector('.sun-icon');
    const moonIcon = themeToggle.querySelector('.moon-icon');
    
    // Check for saved theme preference or default to light
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcons(savedTheme);
    
    themeToggle.addEventListener('click', function() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcons(newTheme);
        
        // Add a ripple effect on theme change
        const ripple = document.createElement('div');
        ripple.className = 'theme-ripple';
        ripple.style.cssText = `
            position: fixed;
            top: ${themeToggle.getBoundingClientRect().top + 20}px;
            left: ${themeToggle.getBoundingClientRect().left + 20}px;
            width: 0;
            height: 0;
            border-radius: 50%;
            background: ${newTheme === 'dark' ? 'rgba(15, 15, 30, 0.9)' : 'rgba(224, 231, 255, 0.9)'};
            transform: translate(-50%, -50%);
            pointer-events: none;
            z-index: 9999;
            transition: width 0.8s ease, height 0.8s ease;
        `;
        document.body.appendChild(ripple);
        
        setTimeout(() => {
            ripple.style.width = '3000px';
            ripple.style.height = '3000px';
        }, 10);
        
        setTimeout(() => {
            ripple.remove();
        }, 800);
    });
    
    function updateThemeIcons(theme) {
        if (theme === 'light') {
            sunIcon.style.display = 'block';
            moonIcon.style.display = 'none';
        } else {
            sunIcon.style.display = 'none';
            moonIcon.style.display = 'block';
        }
    }
    
    const monthNames = ["January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"];
    
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const dayNamesShort = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
    
    // Make events array mutable and stored globally
    let sampleEvents = [
        {
            id: 1,
            title: "Team Standup",
            start: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 9, 0),
            end: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 9, 30),
            calendar: 'work',
            color: 'rgba(255, 107, 107, 0.8)'
        },
        {
            id: 2,
            title: "Product Review",
            start: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 11, 0),
            end: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 12, 0),
            calendar: 'work',
            color: 'rgba(255, 107, 107, 0.8)'
        },
        {
            id: 3,
            title: "Lunch Break",
            start: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 12, 30),
            end: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 13, 30),
            calendar: 'personal',
            color: 'rgba(102, 126, 234, 0.8)'
        },
        {
            id: 4,
            title: "Client Meeting",
            start: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 14, 0),
            end: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 15, 30),
            calendar: 'work',
            color: 'rgba(255, 107, 107, 0.8)'
        },
        {
            id: 5,
            title: "Team Building",
            start: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 1, 16, 0),
            end: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 1, 18, 0),
            calendar: 'team',
            color: 'rgba(74, 222, 128, 0.8)'
        },
        {
            id: 6,
            title: "Design Sprint",
            start: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 2, 10, 0),
            end: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 2, 12, 0),
            calendar: 'work',
            color: 'rgba(255, 107, 107, 0.8)'
        }
    ];
    
    function updateCalendarHeader() {
        const headerElement = document.getElementById('current-date');
        if (currentView === 'week') {
            const startOfWeek = getStartOfWeek(selectedDate);
            const endOfWeek = new Date(startOfWeek);
            endOfWeek.setDate(endOfWeek.getDate() + 6);
            headerElement.textContent = `${monthNames[startOfWeek.getMonth()]} ${startOfWeek.getDate()} - ${endOfWeek.getDate()}, ${startOfWeek.getFullYear()}`;
        } else if (currentView === 'month') {
            headerElement.textContent = `${monthNames[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`;
        }
    }
    
    function getStartOfWeek(date) {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day;
        return new Date(d.setDate(diff));
    }
    
    function renderWeekView() {
        const weekView = document.getElementById('week-view');
        const eventsContainer = document.getElementById('events-container');
        eventsContainer.innerHTML = '';
        
        const startOfWeek = getStartOfWeek(selectedDate);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(endOfWeek.getDate() + 7);
        const START_HOUR = 6; // Start at 6 AM instead of midnight
        
        const dayHeaders = weekView.querySelectorAll('.day-header');
        dayHeaders.forEach((header, index) => {
            const date = new Date(startOfWeek);
            date.setDate(date.getDate() + index);
            
            const dayName = header.querySelector('.day-name');
            const dayNumber = header.querySelector('.day-number');
            
            dayName.textContent = dayNamesShort[date.getDay()];
            dayNumber.textContent = date.getDate();
            
            if (date.toDateString() === currentDate.toDateString()) {
                header.classList.add('today');
            } else {
                header.classList.remove('today');
            }
        });
        
        // Filter events to only show those in the current week
        sampleEvents.forEach(event => {
            // Check if event falls within this week
            const eventDate = new Date(event.start);
            eventDate.setHours(0, 0, 0, 0);
            const weekStart = new Date(startOfWeek);
            weekStart.setHours(0, 0, 0, 0);
            const weekEnd = new Date(endOfWeek);
            weekEnd.setHours(0, 0, 0, 0);
            
            if (eventDate >= weekStart && eventDate < weekEnd) {
                const eventDay = event.start.getDay();
                const startHour = event.start.getHours() + event.start.getMinutes() / 60;
                const endHour = event.end.getHours() + event.end.getMinutes() / 60;
                const duration = endHour - startHour;
                
                // Only show events within our display range (6 AM to 10 PM)
                if (startHour >= START_HOUR && startHour <= 22) {
                const eventBlock = document.createElement('div');
                eventBlock.className = `event-block ${event.calendar}`;
                eventBlock.dataset.eventId = event.id;
                eventBlock.style.background = `linear-gradient(135deg, ${event.color} 0%, ${event.color} 100%)`;
                eventBlock.style.left = `${(eventDay / 7) * 100}%`;
                eventBlock.style.width = `${(1 / 7) * 100 - 0.2}%`;
                // Adjust position based on START_HOUR offset
                eventBlock.style.top = `${(startHour - START_HOUR) * 60}px`;
                eventBlock.style.height = `${duration * 60 - 2}px`;
                eventBlock.innerHTML = `
                    <div style="font-weight: 600; margin-bottom: 2px;">${event.title}</div>
                    <div style="font-size: 0.75rem; opacity: 0.9;">
                        ${formatTime(event.start)} - ${formatTime(event.end)}
                    </div>
                `;
                
                    eventsContainer.appendChild(eventBlock);
                }
            }
        });
        
        updateCurrentTimeIndicator();
        
        // Auto-scroll to current time on initial load
        if (!window.hasScrolledToCurrentTime) {
            scrollToCurrentTime();
            window.hasScrolledToCurrentTime = true;
        }
    }
    
    function scrollToCurrentTime() {
        const now = new Date();
        const currentHour = now.getHours();
        const currentMinutes = now.getMinutes();
        const START_HOUR = 6;
        
        // Only scroll if current time is within our display range
        if (currentHour >= START_HOUR && currentHour <= 22) {
            const timeGrid = document.getElementById('time-grid');
            if (timeGrid) {
                // Calculate scroll position (offset by 2 hours to center current time)
                const scrollPosition = ((currentHour - START_HOUR - 2) * 60) + (currentMinutes);
                
                setTimeout(() => {
                    timeGrid.scrollTop = Math.max(0, scrollPosition);
                }, 100);
            }
        }
    }
    
    function renderMonthView() {
        const monthGrid = document.getElementById('month-dates-grid');
        monthGrid.innerHTML = '';
        
        const firstDay = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
        const lastDay = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0);
        const prevLastDay = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 0);
        
        const startDate = firstDay.getDay();
        const endDate = lastDay.getDate();
        const prevEndDate = prevLastDay.getDate();
        
        for (let i = startDate - 1; i >= 0; i--) {
            const dateCell = createMonthDateCell(prevEndDate - i, true);
            monthGrid.appendChild(dateCell);
        }
        
        for (let i = 1; i <= endDate; i++) {
            const dateCell = createMonthDateCell(i, false);
            const cellDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), i);
            
            if (cellDate.toDateString() === currentDate.toDateString()) {
                dateCell.classList.add('today');
            }
            
            const dayEvents = sampleEvents.filter(event => 
                event.start.toDateString() === cellDate.toDateString()
            );
            
            if (dayEvents.length > 0) {
                const eventsContainer = document.createElement('div');
                eventsContainer.className = 'month-date-events';
                
                dayEvents.slice(0, 3).forEach(event => {
                    const eventDot = document.createElement('div');
                    eventDot.className = 'month-event-dot';
                    eventDot.style.background = event.color;
                    eventDot.textContent = event.title;
                    eventsContainer.appendChild(eventDot);
                });
                
                dateCell.appendChild(eventsContainer);
            }
            
            monthGrid.appendChild(dateCell);
        }
        
        const remainingCells = 42 - (startDate + endDate);
        for (let i = 1; i <= remainingCells; i++) {
            const dateCell = createMonthDateCell(i, true);
            monthGrid.appendChild(dateCell);
        }
    }
    
    function createMonthDateCell(date, isOtherMonth) {
        const cell = document.createElement('div');
        cell.className = 'month-date';
        if (isOtherMonth) {
            cell.classList.add('other-month');
        }
        
        const dateNumber = document.createElement('div');
        dateNumber.className = 'month-date-number';
        dateNumber.textContent = date;
        cell.appendChild(dateNumber);
        
        return cell;
    }
    
    function formatTime(date) {
        const hours = date.getHours();
        const minutes = date.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours % 12 || 12;
        const displayMinutes = minutes < 10 ? '0' + minutes : minutes;
        return `${displayHours}:${displayMinutes} ${ampm}`;
    }
    
    function updateCurrentTimeIndicator() {
        const indicator = document.querySelector('.current-time-indicator');
        if (indicator && currentView === 'week') {
            const now = new Date();
            const hours = now.getHours();
            const minutes = now.getMinutes();
            const START_HOUR = 6;
            
            // Only show indicator if within display range
            if (hours >= START_HOUR && hours <= 22) {
                indicator.style.display = 'block';
                // Adjust position based on START_HOUR offset
                const topPosition = ((hours - START_HOUR) + minutes / 60) * 60;
                indicator.style.top = `${topPosition}px`;
                
                // Update time display
                const timeString = formatTime(now);
                indicator.setAttribute('data-time', timeString);
            } else {
                indicator.style.display = 'none';
            }
        }
    }
    
    function initializeMiniCalendar() {
        const miniCalendarGrid = document.querySelector('.mini-calendar-grid');
        const miniMonthYear = document.querySelector('.mini-month-year');
        
        miniMonthYear.textContent = `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
        
        const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
        const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
        const startDate = firstDay.getDay();
        const endDate = lastDay.getDate();
        
        for (let i = 0; i < startDate; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'mini-day';
            miniCalendarGrid.appendChild(emptyDay);
        }
        
        for (let i = 1; i <= endDate; i++) {
            const dayElement = document.createElement('div');
            dayElement.className = 'mini-day';
            dayElement.textContent = i;
            dayElement.style.color = 'var(--text-on-glass-secondary)';
            dayElement.style.textAlign = 'center';
            dayElement.style.padding = '0.25rem';
            dayElement.style.cursor = 'pointer';
            dayElement.style.borderRadius = '4px';
            dayElement.style.transition = 'all 0.3s ease';
            
            if (i === currentDate.getDate()) {
                dayElement.style.background = 'rgba(102, 126, 234, 0.3)';
                dayElement.style.color = 'var(--text-on-glass)';
                dayElement.style.fontWeight = '600';
            }
            
            dayElement.addEventListener('mouseenter', function() {
                this.style.background = 'var(--hover-bg)';
            });
            
            dayElement.addEventListener('mouseleave', function() {
                if (i !== currentDate.getDate()) {
                    this.style.background = 'transparent';
                }
            });
            
            dayElement.addEventListener('click', function() {
                selectedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
                if (currentView === 'week') {
                    renderWeekView();
                } else if (currentView === 'month') {
                    renderMonthView();
                }
                updateCalendarHeader();
            });
            
            miniCalendarGrid.appendChild(dayElement);
        }
    }
    
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const view = this.dataset.view;
            currentView = view;
            
            document.querySelectorAll('.week-view, .month-view').forEach(v => {
                v.classList.remove('active');
            });
            
            if (view === 'week') {
                document.getElementById('week-view').classList.add('active');
                renderWeekView();
            } else if (view === 'month') {
                document.getElementById('month-view').classList.add('active');
                renderMonthView();
            }
            
            updateCalendarHeader();
        });
    });
    
    document.getElementById('prev-btn').addEventListener('click', function() {
        if (currentView === 'week') {
            selectedDate.setDate(selectedDate.getDate() - 7);
            renderWeekView();
        } else if (currentView === 'month') {
            selectedDate.setMonth(selectedDate.getMonth() - 1);
            renderMonthView();
        }
        updateCalendarHeader();
    });
    
    document.getElementById('next-btn').addEventListener('click', function() {
        if (currentView === 'week') {
            selectedDate.setDate(selectedDate.getDate() + 7);
            renderWeekView();
        } else if (currentView === 'month') {
            selectedDate.setMonth(selectedDate.getMonth() + 1);
            renderMonthView();
        }
        updateCalendarHeader();
    });
    
    document.querySelector('.today-btn').addEventListener('click', function() {
        selectedDate = new Date();
        if (currentView === 'week') {
            renderWeekView();
            // Scroll to current time when clicking Today button
            setTimeout(() => {
                scrollToCurrentTime();
            }, 100);
        } else if (currentView === 'month') {
            renderMonthView();
        }
        updateCalendarHeader();
    });
    
    const newEventBtn = document.querySelector('.new-event-btn');
    const eventModal = document.getElementById('event-modal');
    const modalClose = document.getElementById('modal-close');
    const btnCancel = document.querySelector('.btn-cancel');
    const btnSave = document.querySelector('.btn-save');
    
    newEventBtn.addEventListener('click', function() {
        eventModal.classList.add('active');
        
        const now = new Date();
        const startTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() + 1, 0);
        const endTime = new Date(startTime);
        endTime.setHours(endTime.getHours() + 1);
        
        document.getElementById('event-start').value = formatDateTimeLocal(startTime);
        document.getElementById('event-end').value = formatDateTimeLocal(endTime);
    });
    
    modalClose.addEventListener('click', function() {
        eventModal.classList.remove('active');
    });
    
    btnCancel.addEventListener('click', function() {
        eventModal.classList.remove('active');
    });
    
    btnSave.addEventListener('click', function() {
        const title = document.querySelector('.event-title-input').value;
        const start = new Date(document.getElementById('event-start').value);
        const end = new Date(document.getElementById('event-end').value);
        const description = document.querySelector('.event-description').value;
        const calendar = document.querySelector('.event-calendar-select').value;
        
        if (title) {
            const newEvent = {
                id: sampleEvents.length + 1,
                title: title,
                start: start,
                end: end,
                calendar: calendar,
                description: description,
                color: calendar === 'work' ? 'rgba(255, 107, 107, 0.8)' : 
                       calendar === 'personal' ? 'rgba(102, 126, 234, 0.8)' : 
                       'rgba(74, 222, 128, 0.8)'
            };
            
            sampleEvents.push(newEvent);
            scheduleEngine.addEvent(newEvent); // Sync with schedule engine
            
            if (currentView === 'week') {
                renderWeekView();
            } else if (currentView === 'month') {
                renderMonthView();
            }
            
            eventModal.classList.remove('active');
            
            document.querySelector('.event-title-input').value = '';
            document.querySelector('.event-description').value = '';
            
            // Update stats if dev panel is open
            if (devPanel && devPanel.classList.contains('active')) {
                updateEventStats();
            }
            
            showAINotification('Event created successfully!');
        }
    });
    
    function formatDateTimeLocal(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    }
    
    const aiPromptInput = document.querySelector('.ai-prompt-input');
    const aiSubmitBtn = document.querySelector('.ai-submit-btn');
    const aiPopup = document.getElementById('ai-popup');
    
    // Initialize NLP parser and schedule engine
    const nlpParser = new NLPParser();
    const scheduleEngine = new ScheduleEngine();
    
    // Sync existing events with schedule engine
    sampleEvents.forEach(event => scheduleEngine.addEvent(event));
    
    aiSubmitBtn.addEventListener('click', function() {
        const prompt = aiPromptInput.value.trim();
        if (prompt) {
            processNaturalLanguageInput(prompt);
            aiPromptInput.value = '';
        }
    });
    
    // Process natural language input
    function processNaturalLanguageInput(input) {
        showAINotification('Processing your request...');
        
        // Parse the input
        const parsedEvent = nlpParser.parse(input);
        
        // Check for conflicts
        const conflicts = scheduleEngine.detectConflicts(parsedEvent);
        
        if (conflicts.length > 0) {
            // Show conflict resolution options
            showConflictResolution(conflicts, parsedEvent);
        } else {
            // Find optimal time if not specified
            if (!parsedEvent.start || isNaN(parsedEvent.start.getTime())) {
                const optimalSlot = scheduleEngine.findOptimalTimeSlot(parsedEvent);
                if (optimalSlot) {
                    parsedEvent.start = optimalSlot.start;
                    parsedEvent.end = optimalSlot.end;
                }
            }
            
            // Add the event
            addEventToCalendar(parsedEvent);
            
            // Show suggestions popup with confirmation
            showEventCreatedConfirmation(parsedEvent);
        }
    }
    
    // Add event to calendar
    function addEventToCalendar(eventData) {
        // Ensure dates are proper Date objects
        if (typeof eventData.start === 'string') {
            eventData.start = new Date(eventData.start);
        }
        if (typeof eventData.end === 'string') {
            eventData.end = new Date(eventData.end);
        }
        
        // Validate dates
        if (!eventData.start || isNaN(eventData.start.getTime())) {
            console.error('Invalid start date:', eventData.start);
            showAINotification('Error: Invalid event date');
            return;
        }
        
        const newEvent = {
            id: sampleEvents.length + 1,
            ...eventData,
            aiGenerated: true
        };
        
        console.log('Adding event with dates:', {
            start: newEvent.start,
            end: newEvent.end,
            title: newEvent.title
        }); // Debug log
        
        sampleEvents.push(newEvent);
        scheduleEngine.addEvent(newEvent);
        
        // Refresh view
        if (currentView === 'week') {
            renderWeekView();
        } else if (currentView === 'month') {
            renderMonthView();
        }
        
        // Update stats
        if (devPanel && devPanel.classList.contains('active')) {
            updateEventStats();
        }
    }
    
    // Show event created confirmation
    function showEventCreatedConfirmation(event) {
        const aiPopup = document.getElementById('ai-popup');
        const popupContent = aiPopup.querySelector('.ai-popup-content');
        
        popupContent.innerHTML = `
            <p class="ai-message">✅ Event successfully created!</p>
            <div class="ai-suggestions">
                <div class="event-confirmation-card glass-tertiary">
                    <strong>${event.title}</strong>
                    <span>${formatDate(event.start)} at ${formatTime(event.start)} - ${formatTime(event.end)}</span>
                    <div style="margin-top: 8px;">
                        <span style="display: inline-block; padding: 2px 8px; background: ${event.color}; border-radius: 4px; color: white; font-size: 0.8rem;">
                            ${event.calendar}
                        </span>
                    </div>
                </div>
            </div>
            <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
                <button class="ai-action-btn glass-secondary" onclick="document.getElementById('ai-popup').classList.remove('active')">
                    Done
                </button>
                <button class="ai-action-btn glass-secondary" onclick="editLastEvent()">
                    Edit
                </button>
            </div>
        `;
        
        aiPopup.classList.add('active');
        
        setTimeout(() => {
            aiPopup.classList.remove('active');
        }, 5000);
    }
    
    // Show conflict resolution
    function showConflictResolution(conflicts, newEvent) {
        const aiPopup = document.getElementById('ai-popup');
        const popupContent = aiPopup.querySelector('.ai-popup-content');
        
        const suggestions = scheduleEngine.suggestConflictResolution(conflicts, newEvent);
        const alternativeSlots = scheduleEngine.findAlternativeSlots(newEvent);
        
        let suggestionsHTML = alternativeSlots.map(slot => `
            <div class="ai-suggestion-card glass-tertiary" data-slot='${JSON.stringify(slot)}'>
                <strong>${formatDate(slot.start)}, ${formatTime(slot.start)} - ${formatTime(slot.end)}</strong>
                <span>Available slot with score: ${slot.score}</span>
            </div>
        `).join('');
        
        popupContent.innerHTML = `
            <p class="ai-message">⚠️ Schedule conflict detected!</p>
            <p style="color: var(--text-on-glass-secondary); font-size: 0.9rem; margin-bottom: 1rem;">
                This time conflicts with: ${conflicts[0].existingEvent.title}
            </p>
            <p class="ai-message">Here are alternative times:</p>
            <div class="ai-suggestions">
                ${suggestionsHTML}
            </div>
        `;
        
        // Add click handlers to alternative slots
        popupContent.querySelectorAll('.ai-suggestion-card').forEach(card => {
            card.addEventListener('click', function() {
                const slot = JSON.parse(this.dataset.slot);
                newEvent.start = new Date(slot.start);
                newEvent.end = new Date(slot.end);
                addEventToCalendar(newEvent);
                aiPopup.classList.remove('active');
                showAINotification('Event scheduled at alternative time!');
            });
        });
        
        aiPopup.classList.add('active');
    }
    
    // Format date helper
    function formatDate(date) {
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${days[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()}`;
    }
    
    aiPromptInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            aiSubmitBtn.click();
        }
    });
    
    document.querySelectorAll('.suggestion-chip').forEach(chip => {
        chip.addEventListener('click', function() {
            const suggestions = {
                'Find meeting time': 'Find a 1-hour meeting slot for tomorrow with the team',
                'Block focus time': 'Block 2 hours of focus time in the morning',
                'Reschedule conflicts': 'Identify and resolve scheduling conflicts this week'
            };
            aiPromptInput.value = suggestions[this.textContent] || this.textContent;
            aiPromptInput.focus();
        });
    });
    
    function simulateAIResponse(prompt) {
        setTimeout(() => {
            aiPopup.classList.add('active');
            
            setTimeout(() => {
                aiPopup.classList.remove('active');
            }, 5000);
        }, 1000);
        
        showAINotification('AI is analyzing your request...');
    }
    
    function showAINotification(message) {
        const notification = document.createElement('div');
        notification.className = 'ai-notification glass';
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: 12px;
            color: white;
            font-weight: 500;
            z-index: 2000;
            animation: slideInRight 0.5s ease;
            background: linear-gradient(135deg, rgba(102, 126, 234, 0.9) 0%, rgba(118, 75, 162, 0.9) 100%);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.2);
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.5s ease';
            setTimeout(() => {
                notification.remove();
            }, 500);
        }, 3000);
    }
    
    document.querySelector('.ai-popup-close').addEventListener('click', function() {
        aiPopup.classList.remove('active');
    });
    
    // Function to parse AI suggestion text into event data
    function parseAISuggestion(timeSlot, description) {
        // Parse different time formats
        // Examples: "Tomorrow, 2:00 PM - 3:00 PM", "Thursday, 10:00 AM - 11:00 AM"
        
        const today = new Date();
        let eventDate = new Date();
        let startTime, endTime;
        
        // Parse day
        if (timeSlot.includes('Tomorrow')) {
            eventDate.setDate(today.getDate() + 1);
        } else if (timeSlot.includes('Today')) {
            eventDate = today;
        } else {
            // Parse weekday names
            const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            const dayMatch = days.find(day => timeSlot.includes(day));
            if (dayMatch) {
                const targetDay = days.indexOf(dayMatch);
                const currentDay = today.getDay();
                let daysToAdd = targetDay - currentDay;
                if (daysToAdd <= 0) daysToAdd += 7;
                eventDate.setDate(today.getDate() + daysToAdd);
            }
        }
        
        // Parse time range (e.g., "2:00 PM - 3:00 PM")
        const timeMatch = timeSlot.match(/(\d{1,2}):(\d{2})\s*(AM|PM)\s*-\s*(\d{1,2}):(\d{2})\s*(AM|PM)/);
        if (timeMatch) {
            const [_, startHour, startMin, startPeriod, endHour, endMin, endPeriod] = timeMatch;
            
            // Convert to 24-hour format
            let startH = parseInt(startHour);
            let endH = parseInt(endHour);
            
            if (startPeriod === 'PM' && startH !== 12) startH += 12;
            if (startPeriod === 'AM' && startH === 12) startH = 0;
            if (endPeriod === 'PM' && endH !== 12) endH += 12;
            if (endPeriod === 'AM' && endH === 12) endH = 0;
            
            startTime = new Date(eventDate);
            startTime.setHours(startH, parseInt(startMin), 0, 0);
            
            endTime = new Date(eventDate);
            endTime.setHours(endH, parseInt(endMin), 0, 0);
        }
        
        // Determine calendar type based on description
        let calendar = 'work';
        let color = 'rgba(255, 107, 107, 0.8)';
        
        if (description.toLowerCase().includes('personal')) {
            calendar = 'personal';
            color = 'rgba(102, 126, 234, 0.8)';
        } else if (description.toLowerCase().includes('team')) {
            calendar = 'team';
            color = 'rgba(74, 222, 128, 0.8)';
        }
        
        return {
            title: 'Meeting',
            start: startTime,
            end: endTime,
            calendar: calendar,
            color: color
        };
    }
    
    document.querySelectorAll('.ai-suggestion-card').forEach((card, index) => {
        card.addEventListener('click', function() {
            const timeSlot = this.querySelector('strong').textContent;
            const description = this.querySelector('span').textContent;
            
            // Parse the time slot text to create an actual event
            const eventData = parseAISuggestion(timeSlot, description);
            
            if (eventData) {
                // Add the event to the calendar
                const newEvent = {
                    id: sampleEvents.length + 1,
                    title: eventData.title || 'Meeting',
                    start: eventData.start,
                    end: eventData.end,
                    calendar: eventData.calendar || 'work',
                    color: eventData.color || 'rgba(102, 126, 234, 0.8)',
                    description: description,
                    aiGenerated: true
                };
                
                sampleEvents.push(newEvent);
                
                // Refresh the calendar view
                if (currentView === 'week') {
                    renderWeekView();
                } else if (currentView === 'month') {
                    renderMonthView();
                }
                
                showAINotification(`Event added: ${timeSlot}`);
                aiPopup.classList.remove('active');
                
                // Update stats if dev panel is open
                if (devPanel && devPanel.classList.contains('active')) {
                    updateEventStats();
                }
            }
        });
    });
    
    const aiSuggestBtn = document.querySelector('.ai-suggest-btn');
    aiSuggestBtn.addEventListener('click', function() {
        showAINotification('Analyzing optimal time slots...');
        setTimeout(() => {
            aiPopup.classList.add('active');
        }, 1000);
    });
    
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
    
    initializeMiniCalendar();
    renderWeekView();
    updateCalendarHeader();
    
    setInterval(updateCurrentTimeIndicator, 60000);
    
    document.querySelectorAll('.mini-nav-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            console.log('Mini calendar navigation clicked');
        });
    });
    
    // Dev Panel Functionality
    const devPanel = document.getElementById('dev-panel');
    const devToggle = document.getElementById('dev-toggle');
    const devPanelClose = document.getElementById('dev-panel-close');
    const clearAllEventsBtn = document.getElementById('clear-all-events');
    const resetMockEventsBtn = document.getElementById('reset-mock-events');
    const generateRandomEventsBtn = document.getElementById('generate-random-events');
    const exportEventsBtn = document.getElementById('export-events');
    const importEventsBtn = document.getElementById('import-events');
    
    // Store original mock events
    const originalMockEvents = [
        {
            id: 1,
            title: "Team Standup",
            start: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 9, 0),
            end: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 9, 30),
            calendar: 'work',
            color: 'rgba(255, 107, 107, 0.8)'
        },
        {
            id: 2,
            title: "Product Review",
            start: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 11, 0),
            end: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 12, 0),
            calendar: 'work',
            color: 'rgba(255, 107, 107, 0.8)'
        },
        {
            id: 3,
            title: "Lunch Break",
            start: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 12, 30),
            end: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 13, 30),
            calendar: 'personal',
            color: 'rgba(102, 126, 234, 0.8)'
        },
        {
            id: 4,
            title: "Client Meeting",
            start: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 14, 0),
            end: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 15, 30),
            calendar: 'work',
            color: 'rgba(255, 107, 107, 0.8)'
        },
        {
            id: 5,
            title: "Team Building",
            start: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 1, 16, 0),
            end: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 1, 18, 0),
            calendar: 'team',
            color: 'rgba(74, 222, 128, 0.8)'
        },
        {
            id: 6,
            title: "Design Sprint",
            start: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 2, 10, 0),
            end: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 2, 12, 0),
            calendar: 'work',
            color: 'rgba(255, 107, 107, 0.8)'
        }
    ];
    
    // Toggle dev panel
    devToggle.addEventListener('click', function() {
        devPanel.classList.toggle('active');
        devToggle.classList.toggle('active');
        updateEventStats();
    });
    
    devPanelClose.addEventListener('click', function() {
        devPanel.classList.remove('active');
        devToggle.classList.remove('active');
    });
    
    // Clear all events
    clearAllEventsBtn.addEventListener('click', function() {
        if (confirm('Are you sure you want to clear all events? This action cannot be undone.')) {
            sampleEvents = [];
            // Clear schedule engine events too
            scheduleEngine.events = [];
            if (currentView === 'week') {
                renderWeekView();
            } else if (currentView === 'month') {
                renderMonthView();
            }
            updateEventStats();
            showAINotification('All events cleared successfully!');
        }
    });
    
    // Reset to original mock events
    resetMockEventsBtn.addEventListener('click', function() {
        sampleEvents = JSON.parse(JSON.stringify(originalMockEvents));
        // Update dates to current dates
        const today = new Date();
        sampleEvents.forEach((event, index) => {
            const dayOffset = Math.floor(index / 2);
            event.start = new Date(today.getFullYear(), today.getMonth(), today.getDate() + dayOffset, 
                                  event.start.getHours(), event.start.getMinutes());
            event.end = new Date(today.getFullYear(), today.getMonth(), today.getDate() + dayOffset, 
                                event.end.getHours(), event.end.getMinutes());
        });
        
        // Sync with schedule engine
        scheduleEngine.events = [];
        sampleEvents.forEach(event => scheduleEngine.addEvent(event));
        
        if (currentView === 'week') {
            renderWeekView();
        } else if (currentView === 'month') {
            renderMonthView();
        }
        updateEventStats();
        showAINotification('Mock events restored!');
    });
    
    // Generate random events
    generateRandomEventsBtn.addEventListener('click', function() {
        const eventTitles = [
            'Strategy Meeting', 'Code Review', 'Sprint Planning', 'User Interview',
            'Workshop', 'Training Session', 'One-on-One', 'Brainstorming',
            'Presentation', 'Demo', 'Sync Meeting', 'Retrospective'
        ];
        
        const calendars = ['personal', 'work', 'team'];
        const colors = {
            personal: 'rgba(102, 126, 234, 0.8)',
            work: 'rgba(255, 107, 107, 0.8)',
            team: 'rgba(74, 222, 128, 0.8)'
        };
        
        for (let i = 0; i < 5; i++) {
            const randomDay = Math.floor(Math.random() * 7);
            const randomHour = Math.floor(Math.random() * 10) + 8; // 8 AM to 6 PM
            const randomDuration = Math.floor(Math.random() * 2) + 1; // 1-2 hours
            const randomCalendar = calendars[Math.floor(Math.random() * calendars.length)];
            const randomTitle = eventTitles[Math.floor(Math.random() * eventTitles.length)];
            
            const newEvent = {
                id: sampleEvents.length + 1,
                title: randomTitle,
                start: new Date(currentDate.getFullYear(), currentDate.getMonth(), 
                              currentDate.getDate() + randomDay, randomHour, 0),
                end: new Date(currentDate.getFullYear(), currentDate.getMonth(), 
                            currentDate.getDate() + randomDay, randomHour + randomDuration, 0),
                calendar: randomCalendar,
                color: colors[randomCalendar]
            };
            
            sampleEvents.push(newEvent);
            scheduleEngine.addEvent(newEvent); // Sync with schedule engine
        }
        
        if (currentView === 'week') {
            renderWeekView();
        } else if (currentView === 'month') {
            renderMonthView();
        }
        updateEventStats();
        showAINotification('5 random events generated!');
    });
    
    // Export events
    exportEventsBtn.addEventListener('click', function() {
        const dataStr = JSON.stringify(sampleEvents, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `skedai-events-${new Date().toISOString().split('T')[0]}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        showAINotification('Events exported successfully!');
    });
    
    // Import events
    importEventsBtn.addEventListener('click', function() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = function(e) {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = function(event) {
                try {
                    const importedEvents = JSON.parse(event.target.result);
                    // Convert date strings back to Date objects
                    importedEvents.forEach(event => {
                        event.start = new Date(event.start);
                        event.end = new Date(event.end);
                    });
                    
                    sampleEvents = importedEvents;
                    
                    if (currentView === 'week') {
                        renderWeekView();
                    } else if (currentView === 'month') {
                        renderMonthView();
                    }
                    updateEventStats();
                    showAINotification('Events imported successfully!');
                } catch (error) {
                    showAINotification('Error importing events. Please check the file format.');
                }
            };
            
            reader.readAsText(file);
        };
        
        input.click();
    });
    
    // Update event statistics
    function updateEventStats() {
        const totalEvents = sampleEvents.length;
        const personalEvents = sampleEvents.filter(e => e.calendar === 'personal').length;
        const workEvents = sampleEvents.filter(e => e.calendar === 'work').length;
        const teamEvents = sampleEvents.filter(e => e.calendar === 'team').length;
        
        document.getElementById('total-events-count').textContent = totalEvents;
        document.getElementById('personal-events-count').textContent = personalEvents;
        document.getElementById('work-events-count').textContent = workEvents;
        document.getElementById('team-events-count').textContent = teamEvents;
    }
    
    // Debug options
    document.getElementById('show-event-ids').addEventListener('change', function(e) {
        if (e.target.checked) {
            document.querySelectorAll('.event-block').forEach(block => {
                const eventId = block.dataset.eventId;
                if (eventId && !block.querySelector('.event-id-label')) {
                    const idLabel = document.createElement('div');
                    idLabel.className = 'event-id-label';
                    idLabel.style.cssText = 'font-size: 0.7rem; opacity: 0.7;';
                    idLabel.textContent = `ID: ${eventId}`;
                    block.prepend(idLabel);
                }
            });
        } else {
            document.querySelectorAll('.event-id-label').forEach(label => label.remove());
        }
    });
    
    document.getElementById('enable-console-logs').addEventListener('change', function(e) {
        window.debugMode = e.target.checked;
        if (window.debugMode) {
            console.log('Debug mode enabled');
            console.log('Current events:', sampleEvents);
        }
    });
    
    document.getElementById('show-grid-lines').addEventListener('change', function(e) {
        const calendarView = document.getElementById('calendar-view');
        if (e.target.checked) {
            calendarView.style.backgroundImage = `
                repeating-linear-gradient(90deg, var(--glass-border) 0px, transparent 1px, transparent calc(100% / 7 - 1px), var(--glass-border) calc(100% / 7)),
                repeating-linear-gradient(0deg, var(--glass-border) 0px, transparent 1px, transparent 59px, var(--glass-border) 60px)
            `;
        } else {
            calendarView.style.backgroundImage = 'none';
        }
    });
    
    // Initialize stats on load
    updateEventStats();
    
    console.log('Skedai Calendar initialized successfully');
});