// Simple NLP Parser for calendar events
class NLPParser {
    constructor() {
        this.timePatterns = {
            time12: /(\d{1,2})(?::(\d{2}))?\s*(am|pm|AM|PM)/gi,
            time24: /(\d{1,2}):(\d{2})/g,
            duration: /(\d+)\s*(hour|hr|minute|min|mins)s?/gi,
            relative: /(in\s+)?(\d+)\s*(minute|hour|day|week|month)s?/gi
        };
        
        this.dayPatterns = {
            weekday: /(monday|tuesday|wednesday|thursday|friday|saturday|sunday)/gi,
            relative: /(today|tomorrow|yesterday)/gi,
            date: /(\d{1,2})(?:st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*/gi
        };
        
        this.eventTypes = {
            meeting: ['meeting', 'meet', 'call', 'sync', 'standup', 'review'],
            work: ['work', 'focus', 'deep work', 'project', 'task'],
            personal: ['lunch', 'break', 'personal', 'appointment', 'doctor'],
            team: ['team', 'all-hands', 'workshop', 'training']
        };
    }
    
    // Main parse function
    parse(input) {
        const result = {
            title: this.extractTitle(input),
            time: this.extractTime(input),
            date: this.extractDate(input),
            duration: this.extractDuration(input),
            type: this.extractEventType(input),
            recurrence: this.extractRecurrence(input),
            participants: this.extractParticipants(input)
        };
        
        return this.buildEventObject(result);
    }
    
    // Extract event title
    extractTitle(input) {
        // Remove time and date patterns first
        let title = input
            .replace(this.timePatterns.time12, '')
            .replace(this.timePatterns.time24, '')
            .replace(this.dayPatterns.weekday, '')
            .replace(this.dayPatterns.relative, '')
            .replace(this.dayPatterns.date, '')
            .replace(/\s+at\s+/gi, '')
            .replace(/\s+on\s+/gi, '')
            .replace(/\s+for\s+\d+\s*(hour|minute)s?/gi, '')
            .trim();
        
        // Clean up common words
        const stopWords = ['schedule', 'add', 'create', 'book', 'set', 'up', 'a', 'an', 'the'];
        const words = title.split(' ');
        title = words.filter(word => 
            !stopWords.includes(word.toLowerCase()) || words.length <= 3
        ).join(' ');
        
        return title || 'New Event';
    }
    
    // Extract time from input
    extractTime(input) {
        const matches = input.match(this.timePatterns.time12);
        if (matches && matches.length > 0) {
            return this.parseTime12(matches[0]);
        }
        
        const matches24 = input.match(this.timePatterns.time24);
        if (matches24 && matches24.length > 0) {
            return this.parseTime24(matches24[0]);
        }
        
        return null;
    }
    
    // Parse 12-hour time format
    parseTime12(timeStr) {
        const match = timeStr.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i);
        if (!match) return null;
        
        let [_, hours, minutes = '0', period] = match;
        hours = parseInt(hours);
        minutes = parseInt(minutes);
        
        if (period.toLowerCase() === 'pm' && hours !== 12) {
            hours += 12;
        } else if (period.toLowerCase() === 'am' && hours === 12) {
            hours = 0;
        }
        
        return { hours, minutes };
    }
    
    // Parse 24-hour time format
    parseTime24(timeStr) {
        const match = timeStr.match(/(\d{1,2}):(\d{2})/);
        if (!match) return null;
        
        return {
            hours: parseInt(match[1]),
            minutes: parseInt(match[2])
        };
    }
    
    // Extract date from input
    extractDate(input) {
        // Check for relative days
        const relativeMatch = input.match(this.dayPatterns.relative);
        if (relativeMatch) {
            return this.parseRelativeDay(relativeMatch[0]);
        }
        
        // Check for weekdays
        const weekdayMatch = input.match(this.dayPatterns.weekday);
        if (weekdayMatch) {
            return this.parseWeekday(weekdayMatch[0]);
        }
        
        // Check for specific dates
        const dateMatch = input.match(this.dayPatterns.date);
        if (dateMatch) {
            return this.parseSpecificDate(dateMatch[0]);
        }
        
        return new Date(); // Default to today
    }
    
    // Parse relative day references
    parseRelativeDay(day) {
        const today = new Date();
        const lower = day.toLowerCase();
        
        if (lower === 'today') {
            return today;
        } else if (lower === 'tomorrow') {
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            return tomorrow;
        } else if (lower === 'yesterday') {
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);
            return yesterday;
        }
        
        return today;
    }
    
    // Parse weekday names
    parseWeekday(weekday) {
        const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        const today = new Date();
        const todayIndex = today.getDay();
        const targetIndex = days.indexOf(weekday.toLowerCase());
        
        if (targetIndex === -1) return today;
        
        let daysToAdd = targetIndex - todayIndex;
        if (daysToAdd <= 0) daysToAdd += 7;
        
        const targetDate = new Date(today);
        targetDate.setDate(targetDate.getDate() + daysToAdd);
        return targetDate;
    }
    
    // Parse specific date
    parseSpecificDate(dateStr) {
        const months = {
            jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
            jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
        };
        
        const match = dateStr.match(/(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]+)/i);
        if (!match) return new Date();
        
        const day = parseInt(match[1]);
        const monthStr = match[2].toLowerCase().substring(0, 3);
        const month = months[monthStr];
        
        if (month === undefined) return new Date();
        
        const date = new Date();
        date.setMonth(month);
        date.setDate(day);
        
        // If the date is in the past, assume next year
        if (date < new Date()) {
            date.setFullYear(date.getFullYear() + 1);
        }
        
        return date;
    }
    
    // Extract duration
    extractDuration(input) {
        const match = input.match(this.timePatterns.duration);
        if (!match) return 60; // Default 1 hour
        
        const durationMatch = match[0].match(/(\d+)\s*(hour|minute)/i);
        if (!durationMatch) return 60;
        
        const [_, value, unit] = durationMatch;
        const duration = parseInt(value);
        
        if (unit.toLowerCase().startsWith('hour')) {
            return duration * 60;
        } else {
            return duration;
        }
    }
    
    // Extract event type
    extractEventType(input) {
        const lower = input.toLowerCase();
        
        for (const [type, keywords] of Object.entries(this.eventTypes)) {
            if (keywords.some(keyword => lower.includes(keyword))) {
                return type;
            }
        }
        
        return 'work'; // Default type
    }
    
    // Extract recurrence pattern
    extractRecurrence(input) {
        const patterns = {
            daily: /every\s*day|daily/i,
            weekly: /every\s*week|weekly/i,
            monthly: /every\s*month|monthly/i,
            weekdays: /every\s*weekday|weekdays/i,
            custom: /every\s*(monday|tuesday|wednesday|thursday|friday|saturday|sunday)/i
        };
        
        for (const [type, pattern] of Object.entries(patterns)) {
            if (pattern.test(input)) {
                return { type, pattern: pattern.exec(input)[0] };
            }
        }
        
        return null;
    }
    
    // Extract participants
    extractParticipants(input) {
        const withPattern = /with\s+([^,]+(?:,\s*[^,]+)*)/i;
        const match = input.match(withPattern);
        
        if (match) {
            return match[1].split(',').map(p => p.trim());
        }
        
        return [];
    }
    
    // Build final event object
    buildEventObject(parsed) {
        const date = parsed.date || new Date();
        const time = parsed.time || { hours: 9, minutes: 0 };
        
        const start = new Date(date);
        start.setHours(time.hours, time.minutes, 0, 0);
        
        const end = new Date(start);
        end.setMinutes(end.getMinutes() + parsed.duration);
        
        const typeColors = {
            meeting: 'rgba(255, 107, 107, 0.8)',
            work: 'rgba(102, 126, 234, 0.8)',
            personal: 'rgba(102, 126, 234, 0.8)',
            team: 'rgba(74, 222, 128, 0.8)'
        };
        
        return {
            title: parsed.title,
            start: start,
            end: end,
            calendar: parsed.type === 'personal' ? 'personal' : 
                     parsed.type === 'team' ? 'team' : 'work',
            color: typeColors[parsed.type] || typeColors.work,
            recurrence: parsed.recurrence,
            participants: parsed.participants,
            nlpGenerated: true
        };
    }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NLPParser;
}