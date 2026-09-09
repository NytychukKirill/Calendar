import { useState, useEffect } from 'react'
import { Calendar, dateFnsLocalizer } from 'react-big-calendar'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { uk } from 'date-fns/locale/uk'
import './calendar-theme.css'
import 'react-big-calendar/lib/css/react-big-calendar.css'

const locales = {
    'uk': uk,
}

const localizer = dateFnsLocalizer({
    format,
    parse,
    startOfWeek,
    getDay,
    locales,
})

function App() {
    const [events, setEvents] = useState([])

    useEffect(() => {
        fetch('http://localhost:5000/api/events')
            .then(response => response.json())
            .then(data => {
                const formattedEvents = data.map(event => ({
                    id: event.id,
                    title: event.title,
                    start: new Date(event.startTime),
                    end: new Date(event.endTime),
                    allDay: event.isAllDay
                }))
                setEvents(formattedEvents)
            })
            .catch(error => console.error("Помилка при завантаженні:", error))
    }, [])

    // Настройка форматов текста (исправляем "Вересня" на "Вересень")
    const formats = {
        monthHeaderFormat: (date, culture, localizer) => {
            // LLLL возвращает именительный падеж (вересень)
            const text = localizer.format(date, 'LLLL yyyy', culture);
            // Делаем первую букву заглавной
            return text.charAt(0).toUpperCase() + text.slice(1);
        }
    }

    return (
        // 1. Убрали padding, добавили overflow: 'hidden', чтобы жестко заблокировать скролл
        <div style={{
            height: '100vh',
            width: '100vw',
            overflow: 'hidden',
            background: 'linear-gradient(135deg, #001524 0%, #003a4a 40%, #005f73 80%, #0a9396 100%)',
            color: '#E0F2F1',
            fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif'
        }}>
            {/* 2. Заголовок H2 удален, чтобы календарь занял 100% места */}
            <Calendar
                localizer={localizer}
                events={events}
                startAccessor="start"
                endAccessor="end"
                culture="uk"
                formats={formats} // 3. Применяем наш фикс падежа
                style={{ height: '100%', padding: '15px' }} // 4. Календарь на 100% высоты
            />
        </div>
    )
}

export default App