export interface ZinkbadEvent {
  date: string;
  time: string;
  title: string;
  genre: string;
  ticketUrl: string;
}

export interface ParsedEvent {
  startDate: Date;
  endDate: Date;
  title: string;
  description: string;
  location: string;
  url: string;
}
