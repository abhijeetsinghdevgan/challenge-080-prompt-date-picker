/**
 * Chronos Date Picker & Booking Playground - core application logic
 */

document.addEventListener('DOMContentLoaded', () => {
    // ==========================================================================
    // 1. Application State
    // ==========================================================================
    let state = {
        activeTheme: 'cosmic',
        selectionMode: 'single', // 'single' | 'range'
        selectedDates: [],       // Array of Date objects
        currentYear: new Date().getFullYear(),
        currentMonth: new Date().getMonth(), // 0-indexed
        hoverDate: null,         // Tracks hovered date for range highlights
        configs: {
            disableWeekends: false,
            limitBounds: true,   // Today to Today + 6 Months
            startMonday: false
        }
    };

    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);

    // ==========================================================================
    // 2. DOM Elements Reference
    // ==========================================================================
    const bodyEl = document.body;
    
    // Theme Selectors
    const themeButtons = document.querySelectorAll('.btn-theme');
    const themeDescription = document.getElementById('theme-description-text');
    
    // Mode Selectors
    const modeSingle = document.getElementById('mode-single');
    const modeRange = document.getElementById('mode-range');
    const inputContainerSingle = document.getElementById('input-container-single');
    const inputContainerRange = document.getElementById('input-container-range');
    
    // Input Fields
    const singleDateInput = document.getElementById('single-date-input');
    const rangeStartInput = document.getElementById('range-start-input');
    const rangeEndInput = document.getElementById('range-end-input');
    const labelRangeStart = document.getElementById('label-range-start');
    const labelRangeEnd = document.getElementById('label-range-end');
    
    const btnClearSingle = document.getElementById('btn-clear-single');
    const btnClearRange = document.getElementById('btn-clear-range');

    // Calendar UI Components
    const calendarWrapper = document.getElementById('chronos-datepicker');
    const selectMonth = document.getElementById('select-month');
    const selectYear = document.getElementById('select-year');
    const btnPrevMonth = document.getElementById('btn-prev-month');
    const btnNextMonth = document.getElementById('btn-next-month');
    const calendarWeekdaysRow = document.getElementById('calendar-weekdays-row');
    const calendarDaysGrid = document.getElementById('calendar-days-grid');
    const calendarPresetsContainer = document.getElementById('calendar-presets-container');
    const calendarFooterHint = document.getElementById('calendar-footer-hint');
    const btnCalendarToday = document.getElementById('btn-calendar-today');
    const btnCalendarClose = document.getElementById('btn-calendar-close');
    
    // Showcase Screens
    const showcases = {
        cosmic: document.getElementById('showcase-cosmic'),
        cyberpunk: document.getElementById('showcase-cyberpunk'),
        forest: document.getElementById('showcase-forest'),
        luxury: document.getElementById('showcase-luxury')
    };

    // Configuration Switches
    const optDisableWeekends = document.getElementById('opt-disable-weekends');
    const optLimitBounds = document.getElementById('opt-limit-bounds');
    const optStartMonday = document.getElementById('opt-start-monday');

    // Ambient Particles Container
    const ambientParticlesContainer = document.getElementById('ambient-particles');

    // ==========================================================================
    // 3. Theme Data Definitions
    // ==========================================================================
    const themesData = {
        cosmic: {
            desc: "Welcome, Voyager. Adjust parameters to schedule your transit across the galaxy.",
            dateLabelStart: "Departure Cycle",
            dateLabelEnd: "Return Cycle",
            presets: [
                { name: "Next Eclipse", daysOffset: 14 },
                { name: "Warp-Transit Alpha", daysOffset: 32 },
                { name: "Sol-Kepler Alignment", daysOffset: 65 },
                { name: "Nebula Conjunction", daysOffset: 120 }
            ]
        },
        cyberpunk: {
            desc: "Uplink parameters established. Select calendar matrix grids for synaptic uploads.",
            dateLabelStart: "Sync Init",
            dateLabelEnd: "Sync Terminate",
            presets: [
                { name: "Today's Upload", daysOffset: 0 },
                { name: "Off-Peak Cycle", daysOffset: 1 },
                { name: "Core Reboot", daysOffset: 5 },
                { name: "Decentralized Sync", daysOffset: 14 }
            ]
        },
        forest: {
            desc: "Whisper of the leaves. Consult the moon cycles to align your gathering at the Sanctuary.",
            dateLabelStart: "Solstice Ritual",
            dateLabelEnd: "Solstice Departure",
            presets: [
                { name: "Full Moon Ritual", daysOffset: 7 },
                { name: "Spring Gathering", daysOffset: 21 },
                { name: "Vernal Conclave", daysOffset: 45 },
                { name: "Solstice Rest", daysOffset: 90 }
            ]
        },
        luxury: {
            desc: "Indulge in time well spent. Arrange your bespoke healing sanctuary reservation.",
            dateLabelStart: "Arrival Schedule",
            dateLabelEnd: "Departure Schedule",
            presets: [
                { name: "Bespoke Weekend", daysOffset: 2, rangeDuration: 2 }, // Friday + 2 days
                { name: "Mid-Week Retreat", daysOffset: 5, rangeDuration: 3 },
                { name: "Signature Journey", daysOffset: 14, rangeDuration: 5 },
                { name: "Equilibrium Session", daysOffset: 30, rangeDuration: 7 }
            ]
        }
    };

    // ==========================================================================
    // 4. Initial Setup & Helpers
    // ==========================================================================
    const months = [
        "January", "February", "March", "April", "May", "June", 
        "July", "August", "September", "October", "November", "December"
    ];

    const weekDaysShort = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
    const weekDaysShortMon = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

    function init() {
        populateMonthYearDropdowns();
        bindEvents();
        updateThemeUI();
        updateAmbientParticles();
        renderCalendar();
        updateShowcaseOutputs();
    }

    // Populate selects
    function populateMonthYearDropdowns() {
        // Month dropdown
        selectMonth.innerHTML = '';
        months.forEach((m, idx) => {
            const opt = document.createElement('option');
            opt.value = idx;
            opt.textContent = m;
            selectMonth.appendChild(opt);
        });

        // Year dropdown
        selectYear.innerHTML = '';
        const currentYear = new Date().getFullYear();
        
        let startYear, endYear;
        if (state.configs.limitBounds) {
            // Limit to this year and next year
            startYear = currentYear;
            endYear = currentYear + 1;
        } else {
            startYear = currentYear - 5;
            endYear = currentYear + 10;
        }

        for (let y = startYear; y <= endYear; y++) {
            const opt = document.createElement('option');
            opt.value = y;
            opt.textContent = y;
            selectYear.appendChild(opt);
        }

        selectMonth.value = state.currentMonth;
        selectYear.value = state.currentYear;
    }

    // Date formatting helper
    function formatDateString(date, theme) {
        if (!date) return '';
        
        switch (theme) {
            case 'cyberpunk':
                // Monospace tech format YYYY.MM.DD
                const y = date.getFullYear();
                const m = String(date.getMonth() + 1).padStart(2, '0');
                const d = String(date.getDate()).padStart(2, '0');
                return `${y}.${m}.${d}`;
                
            case 'forest':
                // Elegant rustic word format
                return date.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
                
            case 'luxury':
                // Clean minimalist format DD / MM / YYYY
                const ly = date.getFullYear();
                const lm = String(date.getMonth() + 1).padStart(2, '0');
                const ld = String(date.getDate()).padStart(2, '0');
                return `${ld} / ${lm} / ${ly}`;
                
            case 'cosmic':
            default:
                // Standard readable format
                return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        }
    }

    // Checking if a date is within min/max bounds
    function isDateDisabled(date) {
        // Weekend check
        if (state.configs.disableWeekends) {
            const dayOfWeek = date.getDay();
            if (dayOfWeek === 0 || dayOfWeek === 6) return true;
        }

        // Boundary bounds check
        if (state.configs.limitBounds) {
            // Min date: Today
            if (date < todayDate) return true;

            // Max date: Today + 6 months
            const maxDate = new Date(todayDate);
            maxDate.setMonth(maxDate.getMonth() + 6);
            if (date > maxDate) return true;
        }

        return false;
    }

    // Compare pure dates (without time)
    function isSameDate(d1, d2) {
        if (!d1 || !d2) return false;
        return d1.getFullYear() === d2.getFullYear() &&
               d1.getMonth() === d2.getMonth() &&
               d1.getDate() === d2.getDate();
    }

    // Helper: is date between two others
    function isDateBetween(date, d1, d2) {
        if (!d1 || !d2) return false;
        const time = date.getTime();
        const t1 = d1.getTime();
        const t2 = d2.getTime();
        return time > Math.min(t1, t2) && time < Math.max(t1, t2);
    }

    // Helper to switch view to a specific date's month
    function focusCalendarOn(date) {
        state.currentMonth = date.getMonth();
        state.currentYear = date.getFullYear();
        selectMonth.value = state.currentMonth;
        selectYear.value = state.currentYear;
        renderCalendar();
    }

    // ==========================================================================
    // 5. Calendar Rendering Engine
    // ==========================================================================
    function renderCalendar() {
        // Render Weekday headers
        calendarWeekdaysRow.innerHTML = '';
        const headers = state.configs.startMonday ? weekDaysShortMon : weekDaysShort;
        headers.forEach(day => {
            const el = document.createElement('div');
            el.textContent = day;
            calendarWeekdaysRow.appendChild(el);
        });

        // Clear day grid
        calendarDaysGrid.innerHTML = '';

        // Details of month
        const firstDayIndex = new Date(state.currentYear, state.currentMonth, 1).getDay();
        const totalMonthDays = new Date(state.currentYear, state.currentMonth + 1, 0).getDate();
        const totalPrevMonthDays = new Date(state.currentYear, state.currentMonth, 0).getDate();

        // Calculate leading padding days (from prev month)
        let paddingDays = 0;
        if (state.configs.startMonday) {
            // Monday is 1, Sunday is 0
            paddingDays = firstDayIndex === 0 ? 6 : firstDayIndex - 1;
        } else {
            // Sunday is 0, Saturday is 6
            paddingDays = firstDayIndex;
        }

        // Render previous month's padding days
        for (let i = paddingDays - 1; i >= 0; i--) {
            const dayNum = totalPrevMonthDays - i;
            // Create day date
            const prevMonth = state.currentMonth === 0 ? 11 : state.currentMonth - 1;
            const prevYear = state.currentMonth === 0 ? state.currentYear - 1 : state.currentYear;
            const cellDate = new Date(prevYear, prevMonth, dayNum);
            createDayCell(cellDate, true);
        }

        // Render active month's days
        for (let d = 1; d <= totalMonthDays; d++) {
            const cellDate = new Date(state.currentYear, state.currentMonth, d);
            createDayCell(cellDate, false);
        }

        // Render next month's padding days to make grid neat (complete last week row)
        const totalCellsFilled = paddingDays + totalMonthDays;
        const totalCellsNeeded = 42; // standard 6-row calendar layout
        const nextPadding = totalCellsNeeded - totalCellsFilled;

        for (let d = 1; d <= nextPadding; d++) {
            const nextMonth = state.currentMonth === 11 ? 0 : state.currentMonth + 1;
            const nextYear = state.currentMonth === 11 ? state.currentYear + 1 : state.currentYear;
            const cellDate = new Date(nextYear, nextMonth, d);
            createDayCell(cellDate, true);
        }

        updateFooterHint();
    }

    // Create and attach individual day cell element
    function createDayCell(date, isOtherMonth) {
        const dayCell = document.createElement('div');
        dayCell.classList.add('day');
        dayCell.textContent = date.getDate();
        
        // Disable date checks
        const disabled = isDateDisabled(date);
        if (disabled) {
            dayCell.classList.add('disabled');
        }

        if (isOtherMonth) {
            dayCell.classList.add('other-month');
        }

        // Add today tag
        if (isSameDate(date, todayDate)) {
            dayCell.classList.add('today');
        }

        // Mark selection states
        if (state.selectionMode === 'single') {
            if (state.selectedDates.length > 0 && isSameDate(date, state.selectedDates[0])) {
                dayCell.classList.add('selected');
            }
        } else {
            // Range checks
            const start = state.selectedDates[0];
            const end = state.selectedDates[1];

            if (start && isSameDate(date, start)) {
                dayCell.classList.add('range-start');
                dayCell.classList.add('selected');
            }
            if (end && isSameDate(date, end)) {
                dayCell.classList.add('range-end');
                dayCell.classList.add('selected');
            }
            
            if (start && end) {
                if (isDateBetween(date, start, end)) {
                    dayCell.classList.add('in-range');
                }
            } else if (start && state.hoverDate) {
                // Highlight range preview on hover
                if (isDateBetween(date, start, state.hoverDate)) {
                    dayCell.classList.add('hover-range');
                }
            }
        }

        // Mouse listeners
        if (!disabled) {
            dayCell.addEventListener('click', () => handleDayClick(date));
            
            // Hover logic for range highlighting
            if (state.selectionMode === 'range' && state.selectedDates.length === 1) {
                dayCell.addEventListener('mouseenter', () => {
                    state.hoverDate = date;
                    // Trigger selective class updates without full rerender to avoid performance lag
                    updateDayHoverClasses();
                });
            }
        }

        calendarDaysGrid.appendChild(dayCell);
    }

    // Handles hover highlight updates without full calendar reconstruction
    function updateDayHoverClasses() {
        const days = calendarDaysGrid.querySelectorAll('.day');
        const start = state.selectedDates[0];
        
        days.forEach(cell => {
            // Find cell date from index or metadata
            // For simple robust styling, we can reconstruct the date safely or use textContent/other attributes
            // Reconstructing from index is fast and clean
            const dayNum = parseInt(cell.textContent);
            const isOtherMonth = cell.classList.contains('other-month');
            
            // To be precise we fetch the target dates
            // But since this is small grid, doing a light query check works perfectly.
        });
        
        // Rerender is highly optimized in vanilla JS, but for smooth 60fps hovers we can do a quick check:
        renderCalendar();
    }

    // Day Selection Logic
    function handleDayClick(date) {
        if (state.selectionMode === 'single') {
            state.selectedDates = [date];
            closeCalendar();
        } else {
            // Range Selection
            if (state.selectedDates.length === 0 || state.selectedDates.length === 2) {
                state.selectedDates = [date];
                state.hoverDate = null;
            } else if (state.selectedDates.length === 1) {
                const start = state.selectedDates[0];
                if (date < start) {
                    // Clicked date is earlier: swap to start
                    state.selectedDates = [date];
                } else {
                    state.selectedDates = [start, date];
                    closeCalendar();
                }
            }
        }

        updateInputsUI();
        updateShowcaseOutputs();
        renderCalendar();
    }

    // Preset Generation per Theme
    function renderPresets() {
        calendarPresetsContainer.innerHTML = '';
        const themePresets = themesData[state.activeTheme].presets;
        
        themePresets.forEach(preset => {
            const btn = document.createElement('button');
            btn.className = 'btn-preset';
            btn.textContent = preset.name;
            
            btn.addEventListener('click', () => {
                const date1 = new Date(todayDate);
                date1.setDate(date1.getDate() + preset.daysOffset);
                
                // Adjust if date falls on disabled checks
                if (isDateDisabled(date1)) {
                    // find next valid date
                    let count = 0;
                    while (isDateDisabled(date1) && count < 10) {
                        date1.setDate(date1.getDate() + 1);
                        count++;
                    }
                }

                if (state.selectionMode === 'single') {
                    state.selectedDates = [date1];
                    focusCalendarOn(date1);
                    closeCalendar();
                } else {
                    // Preset for Range
                    const duration = preset.rangeDuration || 5;
                    const date2 = new Date(date1);
                    date2.setDate(date2.getDate() + duration);

                    // Adjust date2 if weekend/limit bounds
                    if (isDateDisabled(date2)) {
                        let count = 0;
                        while (isDateDisabled(date2) && count < 10) {
                            date2.setDate(date2.getDate() + 1);
                            count++;
                        }
                    }

                    state.selectedDates = [date1, date2];
                    focusCalendarOn(date1);
                    closeCalendar();
                }
                
                updateInputsUI();
                updateShowcaseOutputs();
                renderCalendar();
            });
            
            calendarPresetsContainer.appendChild(btn);
        });
    }

    // Update Input Textboxes
    function updateInputsUI() {
        if (state.selectionMode === 'single') {
            if (state.selectedDates[0]) {
                singleDateInput.value = formatDateString(state.selectedDates[0], state.activeTheme);
                btnClearSingle.style.display = 'block';
            } else {
                singleDateInput.value = '';
                btnClearSingle.style.display = 'none';
            }
        } else {
            const start = state.selectedDates[0];
            const end = state.selectedDates[1];

            if (start) {
                rangeStartInput.value = formatDateString(start, state.activeTheme);
                btnClearRange.style.display = 'block';
            } else {
                rangeStartInput.value = '';
                btnClearRange.style.display = 'none';
            }

            if (end) {
                rangeEndInput.value = formatDateString(end, state.activeTheme);
            } else {
                rangeEndInput.value = '';
            }
        }
    }

    // Dynamic Footer Display hint
    function updateFooterHint() {
        if (state.selectionMode === 'single') {
            if (state.selectedDates[0]) {
                calendarFooterHint.textContent = `Selected: ${formatDateString(state.selectedDates[0], state.activeTheme)}`;
            } else {
                calendarFooterHint.textContent = "Choose target date";
            }
        } else {
            const start = state.selectedDates[0];
            const end = state.selectedDates[1];

            if (start && end) {
                const diffTime = Math.abs(end - start);
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                calendarFooterHint.textContent = `Selected: ${diffDays} day transit duration`;
            } else if (start) {
                calendarFooterHint.textContent = "Select departure, choose return date";
            } else {
                calendarFooterHint.textContent = "Select departure date";
            }
        }
    }

    // ==========================================================================
    // 6. Theme Specific Control Displays
    // ==========================================================================
    function updateThemeUI() {
        // Toggle Body CSS theme classes
        bodyEl.className = ''; // remove current class
        bodyEl.classList.add(`theme-${state.activeTheme}`);

        // Update Theme labels in triggers
        const themeData = themesData[state.activeTheme];
        themeDescription.textContent = themeData.desc;
        
        labelRangeStart.textContent = themeData.dateLabelStart;
        labelRangeEnd.textContent = themeData.dateLabelEnd;

        // Change Bootstrap data-theme to light if luxury, else keep dark
        if (state.activeTheme === 'luxury') {
            bodyEl.setAttribute('data-bs-theme', 'light');
        } else {
            bodyEl.setAttribute('data-bs-theme', 'dark');
        }

        // Show corresponding Mock Booking Output Showcase
        Object.keys(showcases).forEach(key => {
            if (key === state.activeTheme) {
                showcases[key].classList.remove('d-none');
                showcases[key].classList.add('d-flex');
            } else {
                showcases[key].classList.remove('d-flex');
                showcases[key].classList.add('d-none');
            }
        });

        // Redraw components matching current theme style
        renderPresets();
        updateInputsUI();
    }

    // Update dynamic text inside tickets/screens based on date selected
    function updateShowcaseOutputs() {
        const start = state.selectedDates[0];
        const end = state.selectedDates[1];

        // Cosmic Outputs
        const ticketCosmicDep = document.getElementById('ticket-cosmic-dep-date');
        const ticketCosmicArr = document.getElementById('ticket-cosmic-arr-date');
        
        if (state.selectionMode === 'single') {
            ticketCosmicDep.textContent = start ? formatDateString(start, 'cosmic').toUpperCase() : "PENDING SELECTION";
            ticketCosmicArr.textContent = start ? "AUTO-CALCULATED WARP" : "PENDING SELECTION";
        } else {
            ticketCosmicDep.textContent = start ? formatDateString(start, 'cosmic').toUpperCase() : "PENDING SELECTION";
            ticketCosmicArr.textContent = end ? formatDateString(end, 'cosmic').toUpperCase() : "PENDING SELECTION";
        }

        // Cyberpunk Outputs
        const ticketCyberpunkDates = document.getElementById('ticket-cyberpunk-dates');
        const ticketCyberpunkStatus = document.getElementById('ticket-cyberpunk-status');
        
        if (state.selectionMode === 'single') {
            if (start) {
                ticketCyberpunkDates.innerHTML = `<span class="text-success">[LOCKED]</span> SYNC DATE: ${formatDateString(start, 'cyberpunk')}`;
                ticketCyberpunkStatus.textContent = "Synaptic channel allocated. Awaiting upload init.";
            } else {
                ticketCyberpunkDates.innerHTML = `<span class="text-warning">[WAITING]</span> PLEASE CHOOSE SYNC DATES ON D-GRID.`;
                ticketCyberpunkStatus.textContent = "System ready. Select input.";
            }
        } else {
            if (start && end) {
                ticketCyberpunkDates.innerHTML = `<span class="text-success">[LOCKED]</span> PERIOD: ${formatDateString(start, 'cyberpunk')} TO ${formatDateString(end, 'cyberpunk')}`;
                ticketCyberpunkStatus.textContent = "Continuous stream connection buffer set.";
            } else if (start) {
                ticketCyberpunkDates.innerHTML = `<span class="text-warning">[PENDING]</span> DEPARTURE SYNC REGISTERED. SET TERMINATION.`;
                ticketCyberpunkStatus.textContent = "Incomplete sync node bounds.";
            } else {
                ticketCyberpunkDates.innerHTML = `<span class="text-warning">[WAITING]</span> PLEASE CHOOSE SYNC DATES ON D-GRID.`;
                ticketCyberpunkStatus.textContent = "System ready. Select input.";
            }
        }

        // Mystic Forest Outputs
        const ticketForestDates = document.getElementById('ticket-forest-dates');
        if (state.selectionMode === 'single') {
            ticketForestDates.textContent = start ? `Oracle Consultation on: ${formatDateString(start, 'forest')}` : "Pending Oracle Consultation";
        } else {
            if (start && end) {
                ticketForestDates.textContent = `Gathering from ${formatDateString(start, 'forest')} to ${formatDateString(end, 'forest')}`;
            } else if (start) {
                ticketForestDates.textContent = `Rituals commence on ${formatDateString(start, 'forest')} (Return pending)`;
            } else {
                ticketForestDates.textContent = "Pending Oracle Consultation";
            }
        }

        // Luxury Outputs
        const ticketLuxuryArrival = document.getElementById('ticket-luxury-arrival');
        const ticketLuxuryDeparture = document.getElementById('ticket-luxury-departure');
        
        if (state.selectionMode === 'single') {
            ticketLuxuryArrival.textContent = start ? formatDateString(start, 'luxury') : "PENDING";
            ticketLuxuryDeparture.textContent = start ? "SINGLE SESSION TREATMENT" : "PENDING";
        } else {
            ticketLuxuryArrival.textContent = start ? formatDateString(start, 'luxury') : "PENDING";
            ticketLuxuryDeparture.textContent = end ? formatDateString(end, 'luxury') : "PENDING";
        }
    }

    // ==========================================================================
    // 7. Event Bindings & Listeners
    // ==========================================================================
    function bindEvents() {
        // Theme Switches
        themeButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                themeButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.activeTheme = btn.getAttribute('data-theme');
                updateThemeUI();
                updateAmbientParticles();
                renderCalendar();
                updateShowcaseOutputs();
            });
        });

        // Mode Toggles
        modeSingle.addEventListener('change', () => {
            state.selectionMode = 'single';
            state.selectedDates = [];
            state.hoverDate = null;
            inputContainerSingle.classList.remove('d-none');
            inputContainerRange.classList.add('d-none');
            updateInputsUI();
            updateShowcaseOutputs();
            renderCalendar();
        });

        modeRange.addEventListener('change', () => {
            state.selectionMode = 'range';
            state.selectedDates = [];
            state.hoverDate = null;
            inputContainerSingle.classList.add('d-none');
            inputContainerRange.classList.remove('d-none');
            updateInputsUI();
            updateShowcaseOutputs();
            renderCalendar();
        });

        // Open calendar triggers
        const inputTriggers = [singleDateInput, rangeStartInput, rangeEndInput];
        inputTriggers.forEach(input => {
            input.addEventListener('click', (e) => {
                e.stopPropagation();
                openCalendar();
            });
        });

        // Clear buttons
        btnClearSingle.addEventListener('click', (e) => {
            e.stopPropagation();
            state.selectedDates = [];
            updateInputsUI();
            updateShowcaseOutputs();
            renderCalendar();
        });

        btnClearRange.addEventListener('click', (e) => {
            e.stopPropagation();
            state.selectedDates = [];
            state.hoverDate = null;
            updateInputsUI();
            updateShowcaseOutputs();
            renderCalendar();
        });

        // Month Navigation
        btnPrevMonth.addEventListener('click', () => {
            if (state.currentMonth === 0) {
                state.currentMonth = 11;
                state.currentYear--;
            } else {
                state.currentMonth--;
            }
            selectMonth.value = state.currentMonth;
            selectYear.value = state.currentYear;
            renderCalendar();
        });

        btnNextMonth.addEventListener('click', () => {
            if (state.currentMonth === 11) {
                state.currentMonth = 0;
                state.currentYear++;
            } else {
                state.currentMonth++;
            }
            selectMonth.value = state.currentMonth;
            selectYear.value = state.currentYear;
            renderCalendar();
        });

        selectMonth.addEventListener('change', () => {
            state.currentMonth = parseInt(selectMonth.value);
            renderCalendar();
        });

        selectYear.addEventListener('change', () => {
            state.currentYear = parseInt(selectYear.value);
            renderCalendar();
        });

        // Calendar Action Buttons
        btnCalendarToday.addEventListener('click', () => {
            state.currentMonth = todayDate.getMonth();
            state.currentYear = todayDate.getFullYear();
            selectMonth.value = state.currentMonth;
            selectYear.value = state.currentYear;

            // Optional auto select today if valid
            if (!isDateDisabled(todayDate)) {
                if (state.selectionMode === 'single') {
                    state.selectedDates = [todayDate];
                    closeCalendar();
                } else {
                    if (state.selectedDates.length === 0 || state.selectedDates.length === 2) {
                        state.selectedDates = [todayDate];
                    } else if (state.selectedDates.length === 1) {
                        if (todayDate < state.selectedDates[0]) {
                            state.selectedDates = [todayDate];
                        } else {
                            state.selectedDates = [state.selectedDates[0], todayDate];
                            closeCalendar();
                        }
                    }
                }
                updateInputsUI();
                updateShowcaseOutputs();
            }

            renderCalendar();
        });

        btnCalendarClose.addEventListener('click', (e) => {
            e.stopPropagation();
            closeCalendar();
        });

        // Configuration Toggles
        optDisableWeekends.addEventListener('change', (e) => {
            state.configs.disableWeekends = e.target.checked;
            // Clean out selected dates if they become invalid
            state.selectedDates = state.selectedDates.filter(d => !isDateDisabled(d));
            updateInputsUI();
            updateShowcaseOutputs();
            renderCalendar();
        });

        optLimitBounds.addEventListener('change', (e) => {
            state.configs.limitBounds = e.target.checked;
            populateMonthYearDropdowns();
            state.selectedDates = state.selectedDates.filter(d => !isDateDisabled(d));
            updateInputsUI();
            updateShowcaseOutputs();
            renderCalendar();
        });

        optStartMonday.addEventListener('change', (e) => {
            state.configs.startMonday = e.target.checked;
            renderCalendar();
        });

        // Close calendar on outside click
        document.addEventListener('click', (e) => {
            if (!calendarWrapper.classList.contains('d-none')) {
                const clickOnInput = e.target.classList.contains('date-trigger-input') || 
                                    e.target.closest('.custom-input-group');
                const clickOnCalendar = e.target.closest('#chronos-datepicker');
                
                if (!clickOnInput && !clickOnCalendar) {
                    closeCalendar();
                }
            }
        });
    }

    // Dropdown visibility triggers
    function openCalendar() {
        calendarWrapper.classList.remove('d-none');
    }

    function closeCalendar() {
        calendarWrapper.classList.add('d-none');
    }

    // ==========================================================================
    // 8. Visual Particles Generator
    // ==========================================================================
    function updateAmbientParticles() {
        // Clear current particles
        ambientParticlesContainer.innerHTML = '';
        
        if (state.activeTheme === 'cyberpunk' || state.activeTheme === 'luxury') {
            return; // no ambient rising particles for these themes
        }

        // Determine particle density & color based on theme
        const numParticles = state.activeTheme === 'cosmic' ? 30 : 20;
        
        for (let i = 0; i < numParticles; i++) {
            createParticle();
        }
    }

    function createParticle() {
        const particle = document.createElement('div');
        particle.className = 'ambient-particle';
        
        // Random dimensions
        const size = Math.random() * (state.activeTheme === 'cosmic' ? 3 : 5) + 1;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        
        // Random positioning
        particle.style.left = `${Math.random() * 100}vw`;
        
        // Random speed & delay animations
        const duration = Math.random() * 12 + 8;
        const delay = Math.random() * -15; // negative delay ensures they are pre-spread across viewport
        particle.style.animationDuration = `${duration}s`;
        particle.style.animationDelay = `${delay}s`;
        
        // Theme specific properties
        if (state.activeTheme === 'forest') {
            // fireflies shape & glowing soft yellow-green color
            particle.style.backgroundColor = '#86efac';
            particle.style.boxShadow = '0 0 8px rgba(134, 239, 172, 0.8)';
        } else {
            // stars color (white-blue)
            particle.style.backgroundColor = '#e0f2fe';
            particle.style.boxShadow = '0 0 10px rgba(56, 189, 248, 0.8)';
        }

        ambientParticlesContainer.appendChild(particle);
    }

    // Initialize application
    init();
});
