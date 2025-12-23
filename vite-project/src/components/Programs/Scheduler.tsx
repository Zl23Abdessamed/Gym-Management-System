import '@schedule-x/theme-default/dist/index.css'
import '../../styles/scheduler.css'
import 'temporal-polyfill/global'
import { useEffect, useState } from 'react';
import { FaPlus } from 'react-icons/fa6';
import { useCalendarApp, ScheduleXCalendar } from '@schedule-x/react'
import SchedulerModal from './SchedulerModal';
import {
    createViewDay,
    createViewMonthAgenda,
    createViewMonthGrid,
    createViewWeek,
} from '@schedule-x/calendar'
import { createEventsServicePlugin } from '@schedule-x/events-service'
import { ZoomInPlugin } from '@starredev/schedule-x-plugins'
import { createCalendarControlsPlugin } from '@schedule-x/calendar-controls'
import { createDragAndDropPlugin } from '@schedule-x/drag-and-drop'
import { createResizePlugin } from '@schedule-x/resize'
import { createCurrentTimePlugin } from '@schedule-x/current-time'
import { createEventModalPlugin } from '@schedule-x/event-modal'

interface Event {
    id: string;
    title: string;
    description: string;
    location: string;
    people: string[];
    start: Temporal.PlainDate;
    end: Temporal.PlainDate;
}

const Scheduler = () => {
    const eventsService = useState(() => createEventsServicePlugin())[0]
    const calendarControls = createCalendarControlsPlugin()
    const eventModal = createEventModalPlugin()


    const [isModalOpen, setIsModalOpen] = useState(false);

    const calendar = useCalendarApp({
        views: [createViewDay(), createViewWeek(), createViewMonthGrid(), createViewMonthAgenda()],
        events: [],
        plugins: [eventsService, new ZoomInPlugin(calendarControls), createDragAndDropPlugin(), createResizePlugin(),
            createCurrentTimePlugin(), eventModal
        ],
        // isDark: true,
    })

    useEffect(() => {
        eventsService.getAll()
    }, [])

    const handleAddEvent = (event: Event) => {
        calendar?.events.add(event);
    };

    return (
        <div>
            <div className="flex items-center justify-end mb-4">
                <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-3 bg-orange-500 text-black px-4 py-2 font-black rounded hover:bg-orange-600 transition-colors">
                    <FaPlus />
                    <span>ADD EVENT</span>
                </button>
            </div>
            <ScheduleXCalendar calendarApp={calendar} />
            <SchedulerModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSubmit={handleAddEvent} />
        </div>
    )
}

export default Scheduler