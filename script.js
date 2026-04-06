 // ========== KALENDAR VA TADBIRLAR ==========
    let currentDate = new Date();
    let currentYear = currentDate.getFullYear();
    let currentMonth = currentDate.getMonth(); // 0-11
    let selectedDateKey = null; // "YYYY-MM-DD" formatida
    
    // Tadbirlar: key = "YYYY-MM-DD", value = massiv
    let events = {};
    
    // Rang tanlash
    let selectedEventColor = "#f59e0b";
    
    // Tahrirlash uchun
    let editingEventId = null; // { dateKey, index }
    
    // DOM elementlari
    const monthYearDisplay = document.getElementById('monthYearDisplay');
    const calendarDaysDiv = document.getElementById('calendarDays');
    const prevMonthBtn = document.getElementById('prevMonthBtn');
    const nextMonthBtn = document.getElementById('nextMonthBtn');
    const selectedDateTextSpan = document.getElementById('selectedDateText');
    const eventsListDiv = document.getElementById('eventsList');
    const addEventBtn = document.getElementById('addEventBtn');
    const eventTitleInput = document.getElementById('eventTitle');
    const eventDescInput = document.getElementById('eventDesc');
    const colorOptions = document.querySelectorAll('.color-opt');
    const editModal = document.getElementById('editEventModal');
    const editEventTitle = document.getElementById('editEventTitle');
    const editEventDesc = document.getElementById('editEventDesc');
    const cancelEditBtn = document.getElementById('cancelEditBtn');
    const confirmEditBtn = document.getElementById('confirmEditBtn');
    const toast = document.getElementById('toastMsg');
    
    // LocalStorage dan yuklash
    function loadEventsFromStorage() {
        const stored = localStorage.getItem('calendar_events_uz');
        if(stored) {
            events = JSON.parse(stored);
        } else {
            // demo tadbirlar
            const today = new Date();
            const demoDate = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
            events = {
                [demoDate]: [
                    { id: Date.now(), title: "Demo tadbir", description: "Kalendar ilovasiga xush kelibsiz!", color: "#f59e0b" }
                ]
            };
            // ertangi kun uchun demo
            const tomorrow = new Date(today);
            tomorrow.setDate(today.getDate()+1);
            const demoDate2 = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth()+1).padStart(2,'0')}-${String(tomorrow.getDate()).padStart(2,'0')}`;
            events[demoDate2] = [
                { id: Date.now()+1, title: "Ertangi uchrashuv", description: "Muhim loyiha muhokamasi", color: "#ec4899" }
            ];
            saveEventsToStorage();
        }
    }
    
    function saveEventsToStorage() {
        localStorage.setItem('calendar_events_uz', JSON.stringify(events));
    }
    
    // Rang tanlash eventlari
    function initColorSelection() {
        colorOptions.forEach(opt => {
            opt.addEventListener('click', () => {
                colorOptions.forEach(c => c.classList.remove('active'));
                opt.classList.add('active');
                selectedEventColor = opt.getAttribute('data-color');
            });
        });
        // default active
        document.querySelector('.color-opt').classList.add('active');
    }
    
    function showToastMsg(msg) {
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2500);
    }
    
    // Kalendarni chizish
    function renderCalendar() {
        const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
        const startWeekday = firstDayOfMonth.getDay(); // 0 = yakshanba, lekin biz dushanba 1 bo'lishi kerak
        let startOffset = startWeekday === 0 ? 6 : startWeekday - 1; // dushanba 0 index
        
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate();
        
        const today = new Date();
        const todayY = today.getFullYear();
        const todayM = today.getMonth();
        const todayD = today.getDate();
        
        calendarDaysDiv.innerHTML = '';
        const totalCells = 42; // 6x7
        
        for(let i = 0; i < totalCells; i++) {
            let dayNumber;
            let isCurrentMonth = true;
            let year = currentYear;
            let month = currentMonth;
            
            if(i < startOffset) {
                // oldingi oy
                dayNumber = prevMonthDays - (startOffset - i) + 1;
                isCurrentMonth = false;
                month = currentMonth - 1;
                if(month < 0) {
                    month = 11;
                    year = currentYear - 1;
                }
            } else if(i >= startOffset + daysInMonth) {
                // keyingi oy
                dayNumber = i - (startOffset + daysInMonth) + 1;
                isCurrentMonth = false;
                month = currentMonth + 1;
                if(month > 11) {
                    month = 0;
                    year = currentYear + 1;
                }
            } else {
                dayNumber = i - startOffset + 1;
                isCurrentMonth = true;
            }
            
            const dateKey = `${year}-${String(month+1).padStart(2,'0')}-${String(dayNumber).padStart(2,'0')}`;
            const dayEvents = events[dateKey] || [];
            
            const cell = document.createElement('div');
            cell.className = 'day-cell';
            if(!isCurrentMonth) cell.classList.add('other-month');
            if(year === todayY && month === todayM && dayNumber === todayD && isCurrentMonth) cell.classList.add('today');
            
            cell.innerHTML = `
                <div class="day-number">${dayNumber}</div>
                <div class="day-events">
                    ${dayEvents.slice(0, 3).map(ev => `<span class="event-dot" style="background: ${ev.color};"></span>`).join('')}
                    ${dayEvents.length > 3 ? `<span style="font-size:10px;">+${dayEvents.length-3}</span>` : ''}
                </div>
            `;
            
            cell.addEventListener('click', (function(key, y, m, d, isCurr) {
                return function() {
                    if(!isCurr) return;
                    selectedDateKey = key;
                    selectedDateTextSpan.innerText = `${d}-${m+1}-${y}`;
                    renderEventsForSelectedDate();
                    renderCalendar(); // highlight uchun qayta render (faqat selected)
                };
            })(dateKey, year, month, dayNumber, isCurrentMonth));
            
            // highlight selected kun
            if(selectedDateKey === dateKey) {
                cell.style.border = "2px solid #fbbf24";
                cell.style.background = "rgba(251,191,36,0.25)";
            }
            
            calendarDaysDiv.appendChild(cell);
        }
        
        const monthNames = ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr"];
        monthYearDisplay.innerText = `${monthNames[currentMonth]} ${currentYear}`;
    }
    
    // Tanlangan kunning tadbirlarini ko'rsatish
    function renderEventsForSelectedDate() {
        if(!selectedDateKey) {
            eventsListDiv.innerHTML = '<div class="no-events">Kun tanlang</div>';
            return;
        }
        const dayEvents = events[selectedDateKey] || [];
        if(dayEvents.length === 0) {
            eventsListDiv.innerHTML = '<div class="no-events"><i class="far fa-calendar-times"></i> Hech qanday tadbir yo\'q</div>';
            return;
        }
        
        eventsListDiv.innerHTML = '';
        dayEvents.forEach((ev, idx) => {
            const eventDiv = document.createElement('div');
            eventDiv.className = 'event-item';
            eventDiv.style.borderLeftColor = ev.color;
            eventDiv.innerHTML = `
                <div class="event-title" style="color: ${ev.color};">${escapeHtml(ev.title)}</div>
                <div class="event-desc">${escapeHtml(ev.description || "Tavsif mavjud emas")}</div>
                <div class="event-actions">
                    <button class="edit-event-btn" data-idx="${idx}"><i class="fas fa-edit"></i> Tahrirlash</button>
                    <button class="delete-event-btn" data-idx="${idx}"><i class="fas fa-trash"></i> O'chirish</button>
                </div>
            `;
            eventsListDiv.appendChild(eventDiv);
        });
        
        // Eventlar uchun tugmalar
        document.querySelectorAll('.edit-event-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(btn.getAttribute('data-idx'));
                openEditModal(idx);
            });
        });
        document.querySelectorAll('.delete-event-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(btn.getAttribute('data-idx'));
                deleteEvent(idx);
            });
        });
    }
    
    function openEditModal(idx) {
        if(!selectedDateKey) return;
        const dayEvents = events[selectedDateKey];
        if(dayEvents && dayEvents[idx]) {
            editingEventId = { dateKey: selectedDateKey, index: idx };
            editEventTitle.value = dayEvents[idx].title;
            editEventDesc.value = dayEvents[idx].description || "";
            editModal.style.display = "flex";
        }
    }
    
    function saveEditedEvent() {
        if(editingEventId) {
            const { dateKey, index } = editingEventId;
            if(events[dateKey] && events[dateKey][index]) {
                events[dateKey][index].title = editEventTitle.value.trim() || "Tadbirsiz";
                events[dateKey][index].description = editEventDesc.value.trim();
                saveEventsToStorage();
                renderCalendar();
                renderEventsForSelectedDate();
                showToastMsg("✏️ Tadbir tahrirlandi");
            }
            closeEditModal();
        }
    }
    
    function deleteEvent(idx) {
        if(selectedDateKey && events[selectedDateKey]) {
            if(confirm("Tadbirni o'chirmoqchimisiz?")) {
                events[selectedDateKey].splice(idx, 1);
                if(events[selectedDateKey].length === 0) {
                    delete events[selectedDateKey];
                }
                saveEventsToStorage();
                renderCalendar();
                renderEventsForSelectedDate();
                showToastMsg("🗑️ Tadbir o'chirildi");
            }
        }
    }
    
    function closeEditModal() {
        editModal.style.display = "none";
        editingEventId = null;
    }
    
    // Yangi tadbir qo'shish
    function addNewEvent() {
        if(!selectedDateKey) {
            showToastMsg("⚠️ Iltimos, avval kalendardan bir kun tanlang!");
            return;
        }
        const title = eventTitleInput.value.trim();
        if(title === "") {
            showToastMsg("Tadbir nomini kiriting!");
            return;
        }
        const description = eventDescInput.value.trim();
        const newEvent = {
            id: Date.now(),
            title: title,
            description: description,
            color: selectedEventColor
        };
        if(!events[selectedDateKey]) events[selectedDateKey] = [];
        events[selectedDateKey].push(newEvent);
        saveEventsToStorage();
        renderCalendar();
        renderEventsForSelectedDate();
        eventTitleInput.value = "";
        eventDescInput.value = "";
        showToastMsg("✅ Tadbir qo'shildi!");
    }
    
    function escapeHtml(str) {
        if(!str) return "";
        return str.replace(/[&<>]/g, function(m) {
            if(m === '&') return '&amp;';
            if(m === '<') return '&lt;';
            if(m === '>') return '&gt;';
            return m;
        });
    }
    
    // Navigatsiya
    function prevMonth() {
        currentMonth--;
        if(currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        renderCalendar();
    }
    
    function nextMonth() {
        currentMonth++;
        if(currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        renderCalendar();
    }
    
    // Eventlar
    prevMonthBtn.addEventListener('click', prevMonth);
    nextMonthBtn.addEventListener('click', nextMonth);
    addEventBtn.addEventListener('click', addNewEvent);
    cancelEditBtn.addEventListener('click', closeEditModal);
    confirmEditBtn.addEventListener('click', saveEditedEvent);
    window.addEventListener('click', (e) => {
        if(e.target === editModal) closeEditModal();
    });
    
    // Boshlang'ich
    loadEventsFromStorage();
    initColorSelection();
    // Agar hech qanday kun tanlanmagan bo'lsa, bugungi kunni tanlash
    const todayKey = `${currentYear}-${String(currentMonth+1).padStart(2,'0')}-${String(currentDate.getDate()).padStart(2,'0')}`;
    selectedDateKey = todayKey;
    selectedDateTextSpan.innerText = `${currentDate.getDate()}-${currentMonth+1}-${currentYear}`;
    renderCalendar();
    renderEventsForSelectedDate();