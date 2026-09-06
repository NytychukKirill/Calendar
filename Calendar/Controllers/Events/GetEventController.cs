using Microsoft.AspNetCore.Mvc;
using Calendar.Data;
using Microsoft.EntityFrameworkCore;

namespace Calendar.Controllers.Events
 
{
    [ApiController]
    [Route("api/events")]
    public class GetEventController : ControllerBase
    {
        private readonly AppDbContext context;
        public GetEventController(AppDbContext context)
        {
            this.context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetEvents([FromQuery] DateTime? start, [FromQuery] DateTime? end)
        {
            var query = context.Events.AsQueryable();

            if(start.HasValue)
            {
                query = query.Where(e => e.StartTime >= start.Value);
            }

            if (end.HasValue)
            {
                query = query.Where(e => e.EndTime <= end.Value);
            }

            var events = await query.ToListAsync();
            return Ok(events);
        }
    }
}
