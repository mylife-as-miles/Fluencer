// app/api/convert/route.ts

import { NextResponse } from "next/server";
import ffmpeg from "fluent-ffmpeg";
import fs from "fs/promises";

export async function POST(request: Request) {
  try {
    const audioBuffer = await request.arrayBuffer();

    const tempWebmFile = "temp.webm";
    await fs.writeFile(tempWebmFile, Buffer.from(audioBuffer));

    const outputWavFile = "output.wav";
    await new Promise<void>((resolve, reject) => {
      ffmpeg(tempWebmFile)
        .toFormat("wav")
        .on("end", async () => {
          resolve();
        })
        .on("error", (err) => {
          console.error(err);
          reject(err);
        })
        .saveToFile(outputWavFile);
    });

    const wavData = await fs.readFile(outputWavFile);
    fs.unlink(tempWebmFile);
    fs.unlink(outputWavFile);

    return new NextResponse(wavData, {
      headers: {
        "Content-Type": "audio/wav",
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Conversion failed" }, { status: 500 });
  }
}


// In order to run this feature, I had to locally install ffmpeg from the official ffmpeg website.
// This might be very important information when deploying the application to a server in order to ensure it continues running there