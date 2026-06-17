import { NextResponse } from "next/server";
import Parser from "rss-parser";

export const revalidate = 3600; 

export async function GET() {
  try {
    const parser = new Parser();
    const feed = await parser.parseURL("https://dotesports.com/feed");
    
   
    const headlines = feed.items.slice(0, 8).map(item => item.title.toUpperCase());
    
    return NextResponse.json({ headlines });
  } catch (error) {
    console.error("RSS Fetch Error:", error);
    return NextResponse.json({ 
      headlines: [
        "UPLINK DELAYED — CHECK BACK SOON", 
        "WAITING FOR TOURNAMENT DATA...",
        "RECONNECTING TO ESPORTS MAINFRAME..."
      ] 
    });
  }
}