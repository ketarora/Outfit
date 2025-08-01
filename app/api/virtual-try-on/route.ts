import { NextResponse } from "next/server"
import sharp from "sharp"

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const userImageFile = formData.get("userImage") as File | null
    const clothingImageFile = formData.get("clothingImage") as File | null

    if (!userImageFile || !clothingImageFile) {
      return NextResponse.json({ error: "Missing required images" }, { status: 400 })
    }

    const userImageBuffer = Buffer.from(await userImageFile.arrayBuffer())
    const clothingImageBuffer = Buffer.from(await clothingImageFile.arrayBuffer())

    const userImage = sharp(userImageBuffer)
    const clothingImage = sharp(clothingImageBuffer)

    // For a real implementation, we would use a more sophisticated method
    // to determine the position and size of the clothing item.
    // For now, we'll just resize the clothing to a fixed width and overlay it
    // in the center of the user's image.
    const clothingMetadata = await clothingImage.metadata()
    const userMetadata = await userImage.metadata()

    if (!clothingMetadata.width || !userMetadata.width || !userMetadata.height) {
      return NextResponse.json({ error: "Could not read image metadata" }, { status: 500 })
    }

    const resizedClothing = await clothingImage
      .resize(Math.floor(userMetadata.width / 2))
      .toBuffer()

    const compositeImage = await userImage
      .composite([
        {
          input: resizedClothing,
          top: Math.floor(userMetadata.height / 3),
          left: Math.floor(userMetadata.width / 4),
        },
      ])
      .png()
      .toBuffer()

    return new NextResponse(compositeImage, {
      headers: {
        "Content-Type": "image/png",
      },
    })
  } catch (error) {
    console.error("Error in virtual try-on:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
