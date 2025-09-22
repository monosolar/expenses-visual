import Button from "@mui/material/Button";
import { useState } from "react";
import useTransactionStore from "./store";

export default function FileUpload() {
  const [files, setFiles] = useState([]);
  const { addTables } = useTransactionStore();

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files);
    setFiles(selectedFiles);

    selectedFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const raw = e.target.result;
        var encoded = new TextEncoder("windows-1252", {
          NONSTANDARD_allowLegacyEncoding: true,
        }).encode(raw);

        const decoder = new TextDecoder("windows-1252");
        const decodedText = decoder.decode(encoded);

        console.log(`📄 ${file.name} content:\n`, decodedText);
        //const parsed = parseCSV(text);
        //addTables(parsed);
        //console.log(`📄 ${file.name} content:\n`, parseCSV(text));
      };
      reader.readAsText(file);
    });
  };

  return (
    <div>
      <input
        multiple
        accept=".csv" // only CSV
        style={{ display: "none" }} // hide input
        id="upload-file"
        type="file"
        onChange={handleFileChange}
      />
      <label htmlFor="upload-file">
        <Button variant="contained" component="span">
          Upload File
        </Button>
      </label>

      {files.length > 0 && (
        <ul>
          {files.map((file) => (
            <li key={file.name}>{file.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
