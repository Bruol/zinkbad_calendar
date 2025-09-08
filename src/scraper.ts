import axios from "axios";
import * as cheerio from "cheerio";
import { ZinkbadEvent, ParsedEvent } from "./types";

export class ZinkbadScraper {
  private readonly baseUrl = "https://www.zinkbad.ch/";
  private readonly location = "Zinkbad Club, Zürich";

  async scrapeEvents(): Promise<ParsedEvent[]> {
    try {
      console.log("Scraping Zinkbad website...");
      const response = await axios.get(this.baseUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; ZinkbadCalendar/1.0)",
        },
      });

      const $ = cheerio.load(response.data);
      const events: ZinkbadEvent[] = [];

      // Extract events from the scrolling items
      $(".item").each((index, element) => {
        const $item = $(element);
        const $link = $item.find("a").first();
        const $p = $item.find("p.info").first();

        if ($p.length > 0) {
          // Extract date/time from the first line
          const dateTimeText = $p.contents().first().text().trim();

          // Extract title from the .titel class
          const titleText = $p.find(".titel").text().trim();

          // Extract genre from the .info class (but not the .titel)
          const genreText = $p.find(".info").not(".titel").text().trim();

          // Parse date and time
          const dateTimeMatch = dateTimeText.match(
            /(\d{2}\.\d{2}\.\d{2,4})\s*\/\s*(\d{2}-\d{2}h?)/
          );

          if (dateTimeMatch && titleText && genreText) {
            const [, dateStr, timeStr] = dateTimeMatch;
            const ticketUrl =
              $link.attr("href") || "https://www.zinkbad.ch/club/ticket.php";

            events.push({
              date: dateStr,
              time: timeStr,
              title: titleText,
              genre: genreText,
              ticketUrl,
            });
          }
        }
      });

      console.log(`Found ${events.length} events`);
      return this.parseEvents(events);
    } catch (error) {
      console.error("Error scraping events:", error);
      throw error;
    }
  }

  private parseEvents(events: ZinkbadEvent[]): ParsedEvent[] {
    const currentYear = new Date().getFullYear();

    return events.map((event) => {
      // Parse date (format: DD.MM.YY or DD.MM.YYYY)
      const [day, month, yearStr] = event.date.split(".");
      const year =
        yearStr.length === 2 ? 2000 + parseInt(yearStr) : parseInt(yearStr);

      // Parse time (format: HH-HHh or HH-HH)
      const timeMatch = event.time.match(/(\d{2})-(\d{2})h?/);
      if (!timeMatch) {
        throw new Error(`Invalid time format: ${event.time}`);
      }

      const [, startHour, endHour] = timeMatch;
      const startTime = parseInt(startHour);
      const endTime = parseInt(endHour);

      // Handle overnight events (end time < start time)
      const endDate = new Date(year, parseInt(month) - 1, parseInt(day));
      if (endTime < startTime) {
        endDate.setDate(endDate.getDate() + 1);
      }

      const startDate = new Date(
        year,
        parseInt(month) - 1,
        parseInt(day),
        startTime
      );
      endDate.setHours(endTime);

      return {
        startDate,
        endDate,
        title: event.title,
        description: `${event.genre} at Zinkbad Club`,
        location: this.location,
        url: event.ticketUrl,
      };
    });
  }
}
