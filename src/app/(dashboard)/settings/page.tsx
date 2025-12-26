"use client";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import imageToBase64 from "@/lib/imagebase64";
import Image from "next/image";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

type ISignatureData = {
  name: string;
  image: string;
};

export default function SettingsPage() {
  const [logo, setLogo] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [signatureData, setSignatureData] = useState<ISignatureData>({
    name: "",
    image: "",
  });

  //　handler for signature data
  const onChangeSignature = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSignatureData((prev) => {
      return {
        ...prev,
        [name]: value,
      };
    });
  };

  //handle on change signature image
  const handleSignatureImage = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;

    if (!files || files.length < 0) return;

    const file = files[0];

    //image to base64
    const image = await imageToBase64(file);

    setSignatureData((prev) => {
      return {
        ...prev,
        image: image,
      };
    });
  };

  //handle on change logo
  const handleOnchangeLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length < 0) return;
    const file = files[0];
    //image to base64
    const image = await imageToBase64(file);
    setLogo(image);
  };

  const fetchData = async () => {
    //fetch logo and signature data from api
    try {
      const response = await fetch("/api/settings");
      const responseData = await response.json();
      console.log("Settings data", responseData);
      if (response.status === 200) {
        setLogo(responseData?.data?.invoiceLogo);
        setSignatureData(
          responseData?.data?.signature || { name: "", image: "" }
        );
      }
    } catch (error) {
      console.log("Error fetching data", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>,
    data: any
  ) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      const response = await fetch("/api/settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (response.status === 200) {
        toast.success("Settings saved successfully");
        fetchData();
      }
    } catch (error) {
      toast.error("Error saving data");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4">
      <div>
        <h1 className="font-semibold text-xl">Settings</h1>
      </div>
      <Accordion type="multiple">
        {/* Invoice Logo */}
        <AccordionItem value="Invoice-Logo">
          <AccordionTrigger className="font-semibold text-base cursor-pointer">
            Invoice Logo
          </AccordionTrigger>
          <AccordionContent>
            <form
              action=""
              className="w-full grid gap-2"
              onSubmit={(e) => handleSubmit(e, { logo })}
            >
              <Input
                onChange={handleOnchangeLogo}
                type="file"
                className="max-w-sm w-full"
              />
              <div className="w-full max-w-sm">
                {logo ? (
                  <Image
                    src={logo as string}
                    alt="Invoice logo"
                    className="aspect-auto h-20 border-2 border-dotted 
                    max-h-20 object-scale-down"
                    width={250}
                    height={96}
                  />
                ) : (
                  <div className="aspect-video h-20 border-dotted flex justify-center items-center rounded-lg">
                    <p className="text-center text-muted-foreground">No Data</p>
                  </div>
                )}
              </div>
              <Button className="w-fit">Save</Button>
            </form>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="Signature-invoice">
          <AccordionTrigger className="font-semibold text-base cursor-pointer">
            Signature Invoice
          </AccordionTrigger>
          <AccordionContent>
            <form
              className="w-full grid gap-2"
              onSubmit={(e) => handleSubmit(e, { signature: signatureData })}
            >
              <Input
                type="text"
                placeholder="Enter your signature name"
                value={signatureData.name}
                onChange={onChangeSignature}
                name="name"
              />
              <Input
                onChange={handleSignatureImage}
                type="file"
                className="max-w-sm w-full"
              />
              <div className="w-full max-w-sm">
                {signatureData.image ? (
                  <Image
                    src={signatureData.image as string}
                    alt="Invoice logo"
                    className="aspect-auto h-20 border-2 border-dotted max-h-20 object-scale-down"
                    width={250}
                    height={96}
                  />
                ) : (
                  <div className="aspect-video h-20 border-dotted flex justify-center items-center rounded-lg">
                    <p className="text-center text-muted-foreground">No Data</p>
                  </div>
                )}
              </div>
              <Button className="w-fit">Save</Button>
            </form>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* Signature in voice */}
    </div>
  );
}
