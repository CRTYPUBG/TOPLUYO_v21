/// https://github.com/webrtc/samples/blob/gh-pages/src/content/peerconnection/perfect-negotiation/js/peer.js


class Peer {

  static SLOTS = {
    microphone: "audio",
    sound:      "audio",
    camera:     "video",
    screen:     "video",
    noise:      "video",
  };

  constructor(me, target, signalSend, user = null) {
    this.me = me;
    this.target = target;
    this.signalSend = signalSend;
    this.user = user;

    this.polite = this.me < this.target;

  /*
    this.pc = new RTCPeerConnection({
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun.cloudflare.com:3478" }
      ],
    });
  */
    this.pc = new RTCPeerConnection(Peer.SERVER)

    console.log(this.pc.getConfiguration());

    /* ---------- SLOT TRANSCEIVERS ---------- */
    this.slots = {};
    for (const [slot, kind] of Object.entries(Peer.SLOTS)) {
      this.slots[slot] = this.pc.addTransceiver(kind, {
        direction: "inactive"
      });
    }
    this.medias = {}


    /* ---------- PERFECT NEGOTIATION FLAGS ---------- */
    this.makingOffer = false;
    this.ignoreOffer = false;
    this.srdAnswerPending = false;

    this.pendingCandidates = [];

    /* ---------- CALLBACKS ---------- */
    this.onTrackAdd = () => {};
    this.onTrackEnd = () => {};
    this.onConnectionState = () => {};

    this._setup();
  }

  /* =====================================================
   *  TRANSCEIVER SLOT API
   * ===================================================== */

  async set(slot, track, stream) {
    console.log(`[DEBUG] peer.set called for slot: ${slot}, track: ${track ? track.id : 'null'}`);
    const transceiver = this.slots[slot];
    if (!transceiver) throw new Error(`Unknown slot: ${slot}`);

    await transceiver.sender.replaceTrack(track);
    transceiver.direction = "sendonly";

    if (stream) {
      transceiver.sender.setStreams(stream);
    }
    // 🔥 Eğer track.bitrate varsa uygula
    if (track?.bitrate) {
      await this._applyBitrate(transceiver.sender, track.bitrate);
    }
    console.log(`[DEBUG] peer.set completed for slot: ${slot}, new direction: ${transceiver.direction}`);
  }

  async del(slot) {
    const transceiver = this.slots[slot];
    if (!transceiver) return;

    await transceiver.sender.replaceTrack(null);
    transceiver.direction = "inactive";
  }


  _midToSlot(mid) {
    const keys = Object.keys(Peer.SLOTS);
    const index = Number(mid);
    return keys[index] ?? null;
  }


  getMedias() {
    const medias = {};
    const slots = Object.keys(Peer.SLOTS);


    let transceivers = this.pc.getTransceivers().filter(e=>{
      const dir = e.currentDirection || e.direction;
      if (!dir || !dir.includes("recv")) return false;
      return true
    })
    
    for (let mid in transceivers) {
      let transceiver = transceivers[mid]
      if (!transceiver.mid) continue;

      const slot = slots[Number(transceiver.mid)%5];
      if (!slot) continue;

      // sadece karşıdan gelen medya
      if (!transceiver.receiver || !transceiver.receiver.track) continue;
      if (transceiver.receiver.track.readyState !== "live") continue;

      const track = transceiver.receiver.track;

      const stream =
        transceiver.receiver.streams?.[0] ||
        new MediaStream([track]);

      medias[slot] = { track, stream };
    }

    return medias;
  }


  /* =====================================================
   *  SETUP
   * ===================================================== */

  _setup() {
    const pc = this.pc;

    pc.onicecandidate = ({ candidate }) => {
      if (candidate) {
        this.signalSend({ type: "candidate", candidate });
      }
    };

    pc.ontrack = (e) => {
      const transceiver = e.transceiver;
      const mid = transceiver?.mid;
      const slot = this._midToSlot(mid);
      if (!slot) return;

      const track = e.track;
      const stream =
        e.streams && e.streams[0]
          ? e.streams[0]
          : new MediaStream([track]);

      this.medias[slot] = { track, stream };

      this.onTrackAdd({ slot, track, stream, transceiver });

      track.onended = () => {
        if (this.medias[slot]) {
          delete this.medias[slot];
          this.onTrackEnd({ slot, track, stream, transceiver });
        }
      };
    };

    
    pc.onconnectionstatechange = () => {
      this.onConnectionState(pc.connectionState);
      if (pc.connectionState === "failed") this.restartIce();
      if (pc.connectionState === "disconnected") this.restartIce();
    };

    /* ---------- PERFECT NEGOTIATION ---------- */

    pc.onnegotiationneeded = async () => {
      console.log("[DEBUG] onnegotiationneeded triggered");
      try {
        if (pc.signalingState !== "stable") return;
        if (this.makingOffer) return;

        this.makingOffer = true;
        await pc.setLocalDescription();
        this.signalSend({
          type: "offer",
          description: pc.localDescription
        });
        console.log("[DEBUG] Sent offer from onnegotiationneeded");
      } catch (err) {
        console.error(err);
      } finally {
        this.makingOffer = false;
      }
    };
  }


  async _applyBitrate(sender, kbps) {
    try{
      const params = sender.getParameters();
      if (!params.encodings) {
        params.encodings = [{}];
      }
      params.encodings[0].maxBitrate = kbps; 
      await sender.setParameters(params);
    }catch(err){
      console.warn('setParameters çalıştırılamadı (eski Safari olabilir):', err);
    }
  }


  /* =====================================================
   *  SIGNALING
   * ===================================================== */

  async signalCome(msg) {
    try {
      /* ---------- ICE ---------- */
      if (msg.type === "candidate") {
        if (!this.pc.remoteDescription) {
          this.pendingCandidates.push(msg.candidate);
        } else {
          await this.pc.addIceCandidate(msg.candidate);
        }
        return;
      }

      /* ---------- SDP ---------- */
      const desc = msg.description;
      if (!desc) return;

      const isStable =
        this.pc.signalingState === "stable" ||
        (this.pc.signalingState === "have-local-offer" && this.srdAnswerPending);

      this.ignoreOffer =
        desc.type === "offer" &&
        !this.polite &&
        (this.makingOffer || !isStable);

      if (this.ignoreOffer) {
        console.warn("Ignoring offer (impolite glare)");
        return;
      }

      this.srdAnswerPending = desc.type === "answer";
      await this.pc.setRemoteDescription(desc);
      this.srdAnswerPending = false;

      for (const c of this.pendingCandidates) {
        await this.pc.addIceCandidate(c);
      }
      this.pendingCandidates.length = 0;

      if (desc.type === "offer") {
        await this.pc.setLocalDescription();
        this.signalSend({
          type: "answer",
          description: this.pc.localDescription
        });
      }
    } catch (e) {
      console.warn("signalCome error", e);
    }
  }

  /* =====================================================
   *  ICE RESTART
   * ===================================================== */

  async restartIce() {
    try {
      await this.pc.setLocalDescription(
        await this.pc.createOffer({ iceRestart: true })
      );
      this.signalSend({
        type: "offer",
        description: this.pc.localDescription
      });
    } catch (e) {
      console.error("ICE restart failed", e);
    }
  }

  close() {
    this.pc.close();
  }
}



Peer.SERVER = { "iceServers": [{ "urls": ["stun:stun.l.google.com:19302", "stun:stun.cloudflare.com:3478", "stun:stun.cloudflare.com:53"] }, { "urls": ["turn:turn.cloudflare.com:3478?transport=udp", "turn:turn.cloudflare.com:3478?transport=tcp", "turns:turn.cloudflare.com:5349?transport=tcp", "turn:turn.cloudflare.com:53?transport=udp", "turn:turn.cloudflare.com:80?transport=tcp", "turns:turn.cloudflare.com:443?transport=tcp"], "username": "g0ac08038e84d405565666d78f958074cba57853694b15ccaf75190614fd9c64", "credential": "f90260d4e3ee2a7b196a7323559e912413ed41455f8d6b82d3a3671bc17fa1f9" }] };