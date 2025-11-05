// Schedule Engine - Core scheduling and optimization logic
class ScheduleEngine {
    constructor() {
        this.events = [];
        this.constraints = {
            workHours: { start: 9, end: 17 },
            lunchTime: { start: 12, end: 13 },
            focusBlocks: [],
            bufferTime: 15, // minutes between meetings
            maxConsecutiveMeetings: 3
        };
        this.preferences = {
            morningProductivity: 'high',
            afternoonEnergy: 'medium',
            preferredMeetingDuration: 60
        };
    }

    // Main optimization function
    optimizeSchedule(events) {
        const optimized = [];
        const sortedEvents = this.sortEventsByPriority(events);
        
        for (const event of sortedEvents) {
            const bestSlot = this.findOptimalTimeSlot(event);
            if (bestSlot) {
                optimized.push({
                    ...event,
                    start: bestSlot.start,
                    end: bestSlot.end,
                    optimizationScore: bestSlot.score
                });
            }
        }
        
        return optimized;
    }

    // Find optimal time slot for an event
    findOptimalTimeSlot(event) {
        const possibleSlots = this.generatePossibleSlots(event);
        const scoredSlots = possibleSlots.map(slot => ({
            ...slot,
            score: this.calculateSlotScore(slot, event)
        }));
        
        scoredSlots.sort((a, b) => b.score - a.score);
        return scoredSlots[0];
    }

    // Generate possible time slots
    generatePossibleSlots(event) {
        const slots = [];
        const duration = event.duration || 60;
        const startDate = new Date(event.preferredDate || new Date());
        
        for (let hour = this.constraints.workHours.start; hour < this.constraints.workHours.end; hour++) {
            for (let minute = 0; minute < 60; minute += 15) {
                const start = new Date(startDate);
                start.setHours(hour, minute, 0, 0);
                
                const end = new Date(start);
                end.setMinutes(end.getMinutes() + duration);
                
                if (this.isSlotAvailable(start, end)) {
                    slots.push({ start, end });
                }
            }
        }
        
        return slots;
    }

    // Check if a time slot is available
    isSlotAvailable(start, end) {
        // Check for conflicts with existing events
        for (const event of this.events) {
            if (this.hasOverlap(start, end, event.start, event.end)) {
                return false;
            }
        }
        
        // Check lunch time constraint
        const lunchStart = new Date(start);
        lunchStart.setHours(this.constraints.lunchTime.start, 0, 0, 0);
        const lunchEnd = new Date(start);
        lunchEnd.setHours(this.constraints.lunchTime.end, 0, 0, 0);
        
        if (this.hasOverlap(start, end, lunchStart, lunchEnd)) {
            return false;
        }
        
        return true;
    }

    // Check if two time ranges overlap
    hasOverlap(start1, end1, start2, end2) {
        return start1 < end2 && start2 < end1;
    }

    // Calculate optimization score for a slot
    calculateSlotScore(slot, event) {
        let score = 100;
        
        // Productivity alignment
        const hour = slot.start.getHours();
        if (hour < 12 && this.preferences.morningProductivity === 'high') {
            score += event.priority === 'high' ? 20 : 10;
        }
        
        // Buffer time consideration
        const hasBufferBefore = this.hasBufferTime(slot.start, 'before');
        const hasBufferAfter = this.hasBufferTime(slot.end, 'after');
        score += (hasBufferBefore ? 5 : 0) + (hasBufferAfter ? 5 : 0);
        
        // Meeting clustering
        const adjacentMeetings = this.countAdjacentMeetings(slot);
        score -= adjacentMeetings * 5;
        
        // Time preference matching
        if (event.preferredTime) {
            const timeDiff = Math.abs(slot.start.getHours() - event.preferredTime);
            score -= timeDiff * 3;
        }
        
        return score;
    }

    // Check buffer time availability
    hasBufferTime(time, direction) {
        const buffer = this.constraints.bufferTime;
        const checkTime = new Date(time);
        
        if (direction === 'before') {
            checkTime.setMinutes(checkTime.getMinutes() - buffer);
        } else {
            checkTime.setMinutes(checkTime.getMinutes() + buffer);
        }
        
        return !this.events.some(event => 
            event.start <= checkTime && checkTime <= event.end
        );
    }

    // Count adjacent meetings
    countAdjacentMeetings(slot) {
        let count = 0;
        const threshold = 30; // minutes
        
        for (const event of this.events) {
            const timeDiff = Math.abs(event.start - slot.start) / 60000;
            if (timeDiff <= threshold) {
                count++;
            }
        }
        
        return count;
    }

    // Sort events by priority
    sortEventsByPriority(events) {
        const priorityMap = { 'high': 3, 'medium': 2, 'low': 1 };
        return events.sort((a, b) => 
            (priorityMap[b.priority] || 1) - (priorityMap[a.priority] || 1)
        );
    }

    // Detect conflicts in schedule
    detectConflicts(newEvent) {
        const conflicts = [];
        
        for (const event of this.events) {
            if (this.hasOverlap(newEvent.start, newEvent.end, event.start, event.end)) {
                conflicts.push({
                    existingEvent: event,
                    type: 'time_overlap',
                    severity: this.calculateConflictSeverity(event, newEvent)
                });
            }
        }
        
        return conflicts;
    }

    // Calculate conflict severity
    calculateConflictSeverity(event1, event2) {
        if (event1.mandatory && event2.mandatory) {
            return 'high';
        } else if (event1.mandatory || event2.mandatory) {
            return 'medium';
        }
        return 'low';
    }

    // Suggest resolution for conflicts
    suggestConflictResolution(conflicts, newEvent) {
        const suggestions = [];
        
        for (const conflict of conflicts) {
            if (conflict.severity === 'low') {
                suggestions.push({
                    action: 'reschedule',
                    target: conflict.existingEvent.priority < newEvent.priority ? 'existing' : 'new',
                    alternativeSlots: this.findAlternativeSlots(conflict.existingEvent)
                });
            } else if (conflict.severity === 'medium') {
                suggestions.push({
                    action: 'negotiate',
                    options: [
                        { type: 'shorten', target: 'both', reduction: 15 },
                        { type: 'virtual', target: 'one' },
                        { type: 'combine', ifSimilar: true }
                    ]
                });
            } else {
                suggestions.push({
                    action: 'escalate',
                    message: 'High-priority conflict requires manual resolution',
                    alternatives: this.findAlternativeSlots(newEvent)
                });
            }
        }
        
        return suggestions;
    }

    // Find alternative time slots
    findAlternativeSlots(event, count = 3) {
        const alternatives = [];
        const slots = this.generatePossibleSlots(event);
        
        for (const slot of slots) {
            if (alternatives.length >= count) break;
            if (this.isSlotAvailable(slot.start, slot.end)) {
                alternatives.push({
                    ...slot,
                    score: this.calculateSlotScore(slot, event)
                });
            }
        }
        
        return alternatives.sort((a, b) => b.score - a.score);
    }

    // Add recurring event logic
    expandRecurringEvent(event, endDate) {
        const expanded = [];
        const { recurrence } = event;
        
        if (!recurrence) return [event];
        
        let currentDate = new Date(event.start);
        const end = new Date(endDate);
        
        while (currentDate <= end) {
            expanded.push({
                ...event,
                start: new Date(currentDate),
                end: new Date(currentDate.getTime() + (event.end - event.start)),
                parentId: event.id,
                instanceDate: new Date(currentDate)
            });
            
            // Move to next occurrence
            switch (recurrence.frequency) {
                case 'daily':
                    currentDate.setDate(currentDate.getDate() + (recurrence.interval || 1));
                    break;
                case 'weekly':
                    currentDate.setDate(currentDate.getDate() + 7 * (recurrence.interval || 1));
                    break;
                case 'monthly':
                    currentDate.setMonth(currentDate.getMonth() + (recurrence.interval || 1));
                    break;
                case 'yearly':
                    currentDate.setFullYear(currentDate.getFullYear() + (recurrence.interval || 1));
                    break;
            }
            
            // Check for max occurrences
            if (recurrence.count && expanded.length >= recurrence.count) {
                break;
            }
        }
        
        return expanded;
    }

    // Update constraints
    updateConstraints(newConstraints) {
        this.constraints = { ...this.constraints, ...newConstraints };
    }

    // Update preferences
    updatePreferences(newPreferences) {
        this.preferences = { ...this.preferences, ...newPreferences };
    }

    // Add event to schedule
    addEvent(event) {
        this.events.push(event);
        this.events.sort((a, b) => a.start - b.start);
    }

    // Remove event from schedule
    removeEvent(eventId) {
        this.events = this.events.filter(e => e.id !== eventId);
    }

    // Get schedule analytics
    getAnalytics() {
        const totalMeetings = this.events.length;
        const totalHours = this.events.reduce((sum, e) => 
            sum + (e.end - e.start) / 3600000, 0
        );
        
        const meetingsByDay = {};
        this.events.forEach(e => {
            const day = e.start.toDateString();
            meetingsByDay[day] = (meetingsByDay[day] || 0) + 1;
        });
        
        return {
            totalMeetings,
            totalHours,
            averageDuration: totalHours / totalMeetings,
            meetingsByDay,
            utilizationRate: (totalHours / (this.constraints.workHours.end - this.constraints.workHours.start)) * 100
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ScheduleEngine;
}