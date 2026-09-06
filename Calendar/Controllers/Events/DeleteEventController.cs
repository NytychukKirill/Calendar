using Calendar.Data;
using Microsoft.AspNetCore.Mvc;

namespace Calendar.Controllers.Events
{
    [ApiController]
    [Route("api/events")]
    public class DeleteEventController : ControllerBase
    {
        private readonly AppDbContext context;
        public DeleteEventController(AppDbContext context)
        {
            this.context = context;
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteEvent(Guid id)
        {
            var eventToDelete = await context.Events.FindAsync(id);

            if(eventToDelete == null)
            {
                return NotFound();
            }

            context.Events.Remove(eventToDelete);
            await context.SaveChangesAsync();

            return NoContent();
        }
    }
}
