import React, { useEffect, useState } from "react";

const API_BASE =
process.env.REACT_APP_API_BASE ||
"http://localhost:5000/api";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png"
];

export default function HealthRecords({
walletAddress
}){

  const [records,setRecords]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");

  const [verifyStatus,setVerifyStatus]=
  useState({});

  const [verifying,setVerifying]=
  useState({});

  useEffect(()=>{

  if(!walletAddress) return;
  const controller = new AbortController();

  const fetchRecords=async()=>{

    try{
      setLoading(true);
      setError("");

    const patientRes=await fetch(
`   ${API_BASE}/patients/wallet/${walletAddress}`,
  {
    signal:controller.signal
  });

  if(!patientRes.ok)
  throw new Error("Patient not found.");

  const patient=
  await patientRes.json();

  const recordRes=await fetch(
` ${API_BASE}/records/patient/${patient._id}`,
  {
    signal:controller.signal
  });

  if(!recordRes.ok)
  throw new Error("Unable to load records.");

  const data=
  await recordRes.json();

  setRecords(data);

  }
  catch(err){
    if(err.name!=="AbortError")
    setError(err.message);
  }
  finally{
    setLoading(false);
  }};

  fetchRecords();
  return ()=>controller.abort();
  },[walletAddress]);

  const convertToBase64=(file)=>
  new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.readAsDataURL(file);
  reader.onload=()=>{

  resolve(
  reader.result.split(",")[1]
  );};

  reader.onerror=reject;
  });

  const handleVerify=
  async(record,file)=>{
  if(!ALLOWED_TYPES.includes(file.type)){
  setVerifyStatus(prev=>({...prev,[record._id]:"Unsupported file type."}));
  return;
  }

  if(file.size>MAX_FILE_SIZE){
  setVerifyStatus(prev=>({...prev,[record._id]:"File exceeds 10 MB."}));
  return;
  }try{
  setVerifying(prev=>({...prev,[record._id]:true}));
  const base64=
  await convertToBase64(file);
  const response=
  await fetch(
`${API_BASE}/records/${record._id}/verify`,{
  method:"POST",
  headers:{
    "Content-Type":
    "application/json"
  },
  body:JSON.stringify({fileBuffer:base64})
  });

  if(!response.ok)
  throw new Error("Verification failed.");

  const result=await response.json();

  setVerifyStatus(prev=>({...prev,[record._id]:result.status}));
  }
  catch(err){
    setVerifyStatus(prev=>({...prev,[record._id]:err.message}));
  }
  finally{setVerifying(prev=>({...prev,[record._id]:false}));}
  };

  if(loading)
  return <p>Loading health records...</p>;

  if(error)
  return <p>{error}</p>;

  return (

    <div className="health-records">
      <h2>Health Records</h2>
      {records.length===0?
      <p>No health records found.</p>
      :<table className="records-table">
      <thead> <tr>
        <th>Title</th>
        <th>Type</th>
        <th>Hospital</th>
        <th>Issued By</th>
        <th>Blockchain</th>
        <th>Verify</th>
        </tr>
        </thead>
      <tbody>
          {records.map(record=>(
            <tr key={record._id}>
              <td>{record.title}</td>
              <td>{record.recordType?.replace("_"," ")??"N/A"}</td>
              <td>{record.hospital?.name??"N/A"}</td>
              <td>{record.issuedBy??"N/A"}</td>
              <td>{record.blockchainTxHash?
                <a href={`https://sepolia.etherscan.io/tx/${record.blockchainTxHash}`}
                target="_blank"rel="noreferrer">   
                </a>:"N/A"}
              </td>
              <td>
                <input type="file"
                disabled={verifying[record._id]} onChange={(e)=>{
                  if(e.target.files[0])handleVerify(record,e.target.files[0]);}}/>
                  <div>{verifying[record._id]?"Verifying...":verifyStatus[record._id]}</div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      }
    </div>
  );
}