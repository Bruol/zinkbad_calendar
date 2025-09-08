import { createEvents } from "ics";
import { ParsedEvent } from "./types";

export class CalendarGenerator {
  generateICS(events: ParsedEvent[]): string {
    const icsEvents = events.map((event) => ({
      start: [
        event.startDate.getFullYear(),
        event.startDate.getMonth() + 1,
        event.startDate.getDate(),
        event.startDate.getHours(),
        event.startDate.getMinutes(),
      ] as [number, number, number, number, number],
      end: [
        event.endDate.getFullYear(),
        event.endDate.getMonth() + 1,
        event.endDate.getDate(),
        event.endDate.getHours(),
        event.endDate.getMinutes(),
      ] as [number, number, number, number, number],
      title: event.title,
      description: event.description,
      location: event.location,
      url: event.url,
      status: "CONFIRMED" as const,
      busyStatus: "BUSY" as const,
      organizer: { name: "Zinkbad Club", email: "booking@zinkbad.ch" },
    }));

    const { error, value } = createEvents(icsEvents);

    if (error) {
      throw new Error(`ICS generation error: ${error}`);
    }

    return value || "";
  }

  generateCalendarWithHeader(events: ParsedEvent[]): string {
    const icsContent = this.generateICS(events);

    return [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Zinkbad Club//Event Calendar//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "X-WR-CALNAME:Zinkbad Club Events",
      "X-WR-CALDESC:Upcoming events at Zinkbad Club, Zürich",
      "X-WR-TIMEZONE:Europe/Zurich",
      icsContent.replace("BEGIN:VCALENDAR", "").replace("END:VCALENDAR", ""),
      "END:VCALENDAR",
    ].join("\r\n");
  }
}
