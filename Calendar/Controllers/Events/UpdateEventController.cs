using Calendar.Data;
using Microsoft.AspNetCore.Mvc;
using Calendar.Models;

namespace Calendar.Controllers.Events
{
    [ApiController]
    [Route("api/events")]
    public class UpdateEventController : ControllerBase
    {
        private readonly AppDbContext context;

        public UpdateEventController(AppDbContext context)
        {
            this.context = context;
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateEvent(Guid id, [FromBody] Event updatedEvent)
        {
            if(updatedEvent.EndTime < updatedEvent.StartTime)
            {
                return BadRequest("Дата закінчення не може бути раніше дати початку.");
            }

            var existingEvent = await context.Events.FindAsync(id);

            if (existingEvent == null)
            {
                return NotFound();
            }

            existingEvent.Title = updatedEvent.Title;
            existingEvent.Description = updatedEvent.Description;
            existingEvent.StartTime = updatedEvent.StartTime;   
            existingEvent.EndTime = updatedEvent.EndTime;
            existingEvent.IsAllDay = updatedEvent.IsAllDay;
            
            await context.SaveChangesAsync();
            return Ok(existingEvent);
        }
    }
}
