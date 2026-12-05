export const uploadImage = async (file) => {
    try {
      //Prepare formdata with file
      const formData = new FormData();
      formData.append("file", file);
  
      //Send request
      const response = await fetch("https://cdn.dealsoffmarket.com/upload", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      
      //If response ok return url
      if (response.ok && data.data) {
        return typeof data.data === 'string'
          ? data.data.replace(/^http:\/\//i, 'https://')
          : data.data;
      } else {
        throw new Error(data.message || "Image upload failed.");
      }
    } catch (error) {
      console.log("Error uploading image:", error);
      return null;
    }
  };