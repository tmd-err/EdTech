import { toast } from "sonner";

export const downloadFile = async (url: string, defaultFilename: string) => {
  const toastId = toast.loading("Préparation du téléchargement...");
  
  try {
    const token = localStorage.getItem("token"); 

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}${url}`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Erreur lors du téléchargement du fichier");
    }


    const blob = await response.blob();

    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = defaultFilename;
    
    document.body.appendChild(link);
    link.click(); // Clic virtuel
    
    // Nettoyage du DOM
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
    
    toast.success("Téléchargement réussi !", { id: toastId });
  } catch (error) {
    console.error(error);
    toast.error("Impossible de télécharger le fichier.", { id: toastId });
  }
};