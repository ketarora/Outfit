"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Camera, Upload, ArrowLeft, Star, ShoppingCart, Heart, Zap } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

const clothingItems = [
  {
    id: 1,
    name: "Elegant Silk Saree",
    price: 4999,
    originalPrice: 7499,
    brand: "Fabindia",
    rating: 4.5,
    reviews: 234,
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=200&h=300&fit=crop&crop=center",
    colors: ["Red", "Blue", "Green", "Gold"],
  },
  {
    id: 2,
    name: "Cotton Kurta Set",
    price: 1299,
    originalPrice: 1899,
    brand: "W for Woman",
    rating: 4.2,
    reviews: 567,
    image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=200&h=300&fit=crop&crop=center",
    colors: ["White", "Pink", "Yellow", "Mint"],
  },
]

export default function VirtualTryOnPage() {
  const [selectedItem, setSelectedItem] = useState(clothingItems[0])
  const [selectedColor, setSelectedColor] = useState(clothingItems[0].colors[0])
  const [userImage, setUserImage] = useState<File | null>(null)
  const [resultImage, setResultImage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleTryOn = async () => {
    if (!userImage) {
      alert("Please upload your photo first.")
      return
    }

    setIsLoading(true)
    setResultImage(null)

    const formData = new FormData()
    formData.append("userImage", userImage)

    // Fetch the clothing image and convert it to a File object
    const response = await fetch(selectedItem.image)
    const blob = await response.blob()
    const clothingImageFile = new File([blob], "clothing.jpg", { type: "image/jpeg" })
    formData.append("clothingImage", clothingImageFile)


    try {
      const res = await fetch("/api/virtual-try-on", {
        method: "POST",
        body: formData,
      })

      if (res.ok) {
        const imageBlob = await res.blob()
        const imageUrl = URL.createObjectURL(imageBlob)
        setResultImage(imageUrl)
      } else {
        alert("Failed to perform virtual try-on. Please try again.")
      }
    } catch (error) {
      console.error("Error during virtual try-on:", error)
      alert("An error occurred during the virtual try-on process.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
              <h1 className="text-2xl font-bold text-gray-800">Virtual Try-On Studio</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Virtual Try-On Area */}
          <div className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Camera className="w-5 h-5" />
                  Virtual Fitting Room
                </CardTitle>
                <CardDescription>Upload your photo to see how clothes look on you</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
                    <input
                      type="file"
                      accept="image/*"
                      ref={fileInputRef}
                      onChange={(e) => setUserImage(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                    <Button onClick={() => fileInputRef.current?.click()} className="mb-4">
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Your Photo
                    </Button>
                    {userImage && <p className="text-gray-600">Selected: {userImage.name}</p>}
                  </div>

                  {resultImage ? (
                    <div className="relative">
                      <Image
                        src={resultImage}
                        alt="Virtual try-on result"
                        width={300}
                        height={400}
                        className="rounded-lg shadow-lg mx-auto"
                      />
                    </div>
                  ) : (
                     <div className="relative inline-block">
                        <Image
                            src="https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=300&h=400&fit=crop&crop=center"
                            alt="Virtual try-on preview"
                            width={300}
                            height={400}
                            className="rounded-lg shadow-lg"
                        />
                     </div>
                  )}

                  <div className="flex gap-4 mt-6">
                    <Button onClick={handleTryOn} disabled={!userImage || isLoading} className="flex-1 bg-purple-600 hover:bg-purple-700">
                      {isLoading ? "Processing..." : "Try On"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Clothing Selection */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Try These Items</CardTitle>
                <CardDescription>Select clothing items to virtually try on</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {clothingItems.map((item) => (
                    <div
                      key={item.id}
                      className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                        selectedItem.id === item.id ? "bg-purple-50 border-purple-200" : "bg-white hover:bg-gray-50"
                      }`}
                      onClick={() => setSelectedItem(item)}
                    >
                      <div className="flex gap-3">
                        <Image
                          src={item.image || "/placeholder.svg"}
                          alt={item.name}
                          width={60}
                          height={80}
                          className="rounded-md object-cover"
                        />
                        <div className="flex-1">
                          <h4 className="font-semibold text-sm">{item.name}</h4>
                          <p className="text-xs text-gray-500 mb-1">{item.brand}</p>
                          <div className="flex items-center gap-1 mb-2">
                            <Star className="w-3 h-3 text-yellow-400 fill-current" />
                            <span className="text-xs text-gray-600">
                              {item.rating} ({item.reviews})
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-green-600">₹{item.price.toLocaleString("en-IN")}</span>
                            <span className="text-xs text-gray-500 line-through">
                              ₹{item.originalPrice.toLocaleString("en-IN")}
                            </span>
                          </div>
                          <Badge variant="secondary" className="text-xs mt-1">
                            {Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)}% off
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
