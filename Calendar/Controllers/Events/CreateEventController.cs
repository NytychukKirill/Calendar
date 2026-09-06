using Calendar.Data;
using Microsoft.AspNetCore.Mvc;
using Calendar.Models;

namespace Calendar.Controllers.Events
{
    [ApiController]
    [Route("api/events")]
    public class CreateEventController : ControllerBase
    {
        private readonly AppDbContext context;
        public CreateEventController(AppDbContext context)
        {
            this.context = context;
        }

        [HttpPost]
        public async Task<IActionResult> CreateEvent([FromBody] Event newEvent)
        {
            if (newEvent.EndTime < newEvent.StartTime)
            {
                return BadRequest("Дата закінчення не може бути раніше дати початку..");
            }

            context.Events.Add(newEvent);
            await context.SaveChangesAsync();

            return Ok(newEvent);
        }
    }
}