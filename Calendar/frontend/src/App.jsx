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

// Винесли загальні стилі для інпутів, щоб не дублювати код
const inputStyles = {
    padding: '10px',
    borderRadius: '8px',
    border: '1px solid rgba(0, 255, 213, 0.2)',
    background: 'rgba(0, 0, 0, 0.2)',
    color: '#E0F2F1',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
    fontFamily: 'inherit'
}

function App() {
    const [events, setEvents] = useState([])

    // Стани модального вікна
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [eventTitle, setEventTitle] = useState('')
    const [eventDescription, setEventDescription] = useState('')

    // НОВІ СТАНИ ДЛЯ ДАТИ ТА ЧАСУ (у форматі YYYY-MM-DDTHH:mm для input)
    const [eventStart, setEventStart] = useState('')
    const [eventEnd, setEventEnd] = useState('')

    const fetchEvents = () => {
        fetch('https://localhost:7092/api/events')
            .then(response => response.json())
            .then(data => {
                const formattedEvents = data.map(event => ({
                    id: event.id,
                    title: event.title,
                    description: event.description,
                    start: new Date(event.startTime),
                    end: new Date(event.endTime),
                    allDay: event.isAllDay
                }))
                setEvents(formattedEvents)
            })
            .catch(error => console.error("Помилка при завантаженні:", error))
    }

    useEffect(() => {
        fetchEvents()
    }, [])

    const formats = {
        monthHeaderFormat: (date, culture, localizer) => {
            const text = localizer.format(date, 'LLLL yyyy', culture);
            return text.charAt(0).toUpperCase() + text.slice(1);
        }
    }

    // Обробник кліку по сітці
    const handleSelectSlot = (slotInfo) => {
        // Форматуємо дату для інпута datetime-local (наприклад: 2026-09-10T12:00)
        setEventStart(format(slotInfo.start, "yyyy-MM-dd'T'HH:mm"))

        // Якщо клік був у режимі "Місяць", робимо подію тривалістю 1 годину за замовчуванням
        let end = slotInfo.end;
        if (slotInfo.start.getTime() === slotInfo.end.getTime() || slotInfo.slots?.length === 1) {
            end = new Date(slotInfo.start.getTime() + 60 * 60 * 1000); // додаємо 1 годину
        }
        setEventEnd(format(end, "yyyy-MM-dd'T'HH:mm"))

        setIsModalOpen(true)
    }

    const handleSaveEvent = async () => {
        if (!eventTitle.trim()) return;

        // Перетворюємо рядки з інпутів назад у повноцінний ISO формат для C#
        const startDate = new Date(eventStart);
        const endDate = new Date(eventEnd);

        const newEvent = {
            title: eventTitle,
            description: eventDescription,
            startTime: startDate.toISOString(),
            endTime: endDate.toISOString(),
            // Якщо час початку і кінця однаковий (наприклад 00:00), вважаємо подію на весь день
            isAllDay: startDate.getTime() === endDate.getTime()
        }

        try {
            const response = await fetch('https://localhost:7092/api/events', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newEvent)
            })

            if (response.ok) {
                fetchEvents()
                closeModal()
            } else {
                console.error("Помилка сервера:", response.status)
            }
        } catch (error) {
            console.error("Помилка при збереженні:", error)
        }
    }

    const closeModal = () => {
        setIsModalOpen(false)
        setEventTitle('')
        setEventDescription('')
        setEventStart('')
        setEventEnd('')
    }

    return (
        <div style={{
            height: '100vh', width: '100vw', overflow: 'hidden',
            background: 'linear-gradient(135deg, #001524 0%, #003a4a 40%, #005f73 80%, #0a9396 100%)',
            color: '#E0F2F1', fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif',
            position: 'relative'
        }}>
            <Calendar
                localizer={localizer}
                events={events}
                startAccessor="start"
                endAccessor="end"
                culture="uk"
                formats={formats}
                selectable={true}
                onSelectSlot={handleSelectSlot}
                style={{ height: '100%', padding: '15px' }}
            />

            {isModalOpen && (
                <div style={{
                    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0, 21, 36, 0.7)',
                    display: 'flex', justifyContent: 'center', alignItems: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        background: 'rgba(0, 150, 136, 0.15)',
                        backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
                        padding: '25px', borderRadius: '16px',
                        border: '1px solid rgba(0, 255, 213, 0.3)',
                        boxShadow: '0 10px 40px rgba(0, 20, 30, 0.5)',
                        width: '360px', display: 'flex', flexDirection: 'column', gap: '15px'
                    }}>
                        <h3 style={{ margin: 0, color: '#80DEEA', textAlign: 'center' }}>Нова подія</h3>

                        <input
                            type="text"
                            placeholder="Назва..."
                            value={eventTitle}
                            onChange={e => setEventTitle(e.target.value)}
                            style={inputStyles}
                        />

                        {/* НОВИЙ БЛОК ДЛЯ ЧАСУ */}
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <div style={{ flex: 1 }}>
                                <label style={{ display: 'block', fontSize: '0.8rem', color: '#80DEEA', marginBottom: '4px' }}>
                                    Початок
                                </label>
                                <input
                                    type="datetime-local"
                                    value={eventStart}
                                    onChange={e => setEventStart(e.target.value)}
                                    style={inputStyles}
                                />
                            </div>
                            <div style={{ flex: 1 }}>
                                <label style={{ display: 'block', fontSize: '0.8rem', color: '#80DEEA', marginBottom: '4px' }}>
                                    Кінець
                                </label>
                                <input
                                    type="datetime-local"
                                    value={eventEnd}
                                    onChange={e => setEventEnd(e.target.value)}
                                    style={inputStyles}
                                />
                            </div>
                        </div>

                        <textarea
                            placeholder="Опис (необов'язково)..."
                            value={eventDescription}
                            onChange={e => setEventDescription(e.target.value)}
                            style={{ ...inputStyles, minHeight: '80px', resize: 'vertical' }}
                        />

                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px' }}>
                            <button onClick={closeModal} style={{
                                padding: '8px 16px', borderRadius: '8px', border: 'none',
                                background: 'rgba(255, 255, 255, 0.1)', color: '#E0F2F1', cursor: 'pointer'
                            }}>Скасувати</button>

                            <button onClick={handleSaveEvent} style={{
                                padding: '8px 16px', borderRadius: '8px', border: 'none',
                                background: 'linear-gradient(135deg, #00E5FF, #00B0FF)',
                                color: '#001524', fontWeight: 'bold', cursor: 'pointer'
                            }}>Зберегти</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default App