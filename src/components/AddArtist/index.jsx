import styles from "./style.module.css";
import { useEffect, useRef, useState } from "react";
import { HiPlus } from "react-icons/hi";
import api from "../../apiCalls/apiCalls";
import axios from "axios";

function AddArtist({ setShowPopup }) {
  const [fetchArtistImgRetryCount, setFetchArtistImgRetryCount] = useState(0);
  const maxFetchArtistImgRetryCount = 3;
  const inputRef = useRef(null);
  const options = {
    method: "GET",
    // Absolute URL: axios' default baseURL (the chexi-server API) must not
    // be prepended to this same-origin Netlify Function path.
    url: `${window.location.origin}/.netlify/functions/yt-search`,
    params: {},
  };

  useEffect(() => inputRef.current.focus(), []);

  const getArtistImg = async (artistName) => {
    try {
      options.params.query = artistName;
      const res = await axios.request(options);
      // const img = res.data.results[0].channel.icon; old api
      const img = res.data.data[0]?.thumbnail[0]?.url;
      return img;
    } catch (err) {
      if (fetchArtistImgRetryCount < maxFetchArtistImgRetryCount) {
        setTimeout(() => {
          setFetchArtistImgRetryCount(
            (prevFetchArtistImgRetryCount) => prevFetchArtistImgRetryCount + 1
          );
        }, 1000);
      }
    }
  };

  const HandleAddArtist = async () => {
    const artistName = inputRef.current.value;
    if (artistName.trim()) {
      setShowPopup(false);
      let artistImg = await getArtistImg(artistName);
      while (
        !artistImg &&
        fetchArtistImgRetryCount < maxFetchArtistImgRetryCount
      ) {
        artistImg = await getArtistImg(artistName);
      }

      if (artistImg) {
        await api.post("users/addfavoriteartist", {
          artistName: artistName,
          artistImg: artistImg,
        });
      }

      setShowPopup(null);
    }
  };

  return (
    <div className={styles.addNewArtistPopup}>
      <input
        type="text"
        ref={inputRef}
        className={styles.popupInput}
        placeholder="Artist name"
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            HandleAddArtist();
          }
        }}
      />
      <button onClick={HandleAddArtist} className={styles.popupButton}>
        <HiPlus size={25} />
      </button>
    </div>
  );
}

export default AddArtist;
