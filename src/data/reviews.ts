export interface GoogleReview {
  reviewId: string;
  author: string;
  profilePhotoUrl: string;
  starRating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  createTime: string;
  updateTime: string;
  /** Optional owner-tagged metadata (never invented for existing Google reviews). */
  area?: string;
  service?: string;
}

export interface ReviewHighlight {
  id: string;
  name: string;
  rating: number;
  quote: string;
}

/**
 * Exact 9 verified Google reviews retrieved verbatim from propertiesmaidclean.co.uk/reviews.
 * Note: Total Google profile shows 4.5★ across 156 reviews (150 five-star ratings);
 * only the 9 individual reviews embedded on the live website are reproduced here.
 */
export const GOOGLE_REVIEWS: GoogleReview[] = [
  {
    reviewId: "AbFvOqnGrr0jqa_1mHVNn5Pmv3AezPTPdQFWz2qNIK2jivIfE2lPiBAVVSia0CcGITdSYENXfrXM",
    author: "Halima Abu",
    profilePhotoUrl:
      "https://lh3.googleusercontent.com/a/ACg8ocKddsWM58Ukgb4vfNA0Aw0MBYzBLL2KAg4qnd9uaCrgnYRFVw=s120-c-rp-mo-br100",
    starRating: 5,
    comment: "Amazing service",
    createTime: "2026-10-31T14:10:21.049572Z",
    updateTime: "2026-10-31T14:10:21.049572Z",
  },
  {
    reviewId: "AbFvOqk5IMRBGCwPCQ_uG7G8ULvMthUWWwfXdd8wsyDFrsAF-bkgw8ZfYIPkVy9WL3Q1rVl-C6Yafw",
    author: "Lindsay Clark",
    profilePhotoUrl:
      "https://lh3.googleusercontent.com/a/ACg8ocLKxcytuebyW5yrTR3atQw9QgAbJKmQ_TT1b8Nw46zlv4vgFA=s120-c-rp-mo-br100",
    starRating: 4,
    comment:
      "My cleaner and I are getting to know the jobs that need doing. I will expect to let her get on with everything soon. My experience with the company has been good, they found someone immediately.",
    createTime: "2026-10-16T01:29:20.673112Z",
    updateTime: "2026-10-16T01:29:20.673112Z",
  },
  {
    reviewId: "AbFvOqnJJP3xlauaBrmXtv1k1xHDcXctl2sS2CJ6yDeM7HhXWAWtfeKLkbiYsUb3ZgeiQB2INv29",
    author: "Jenae Downes",
    profilePhotoUrl:
      "https://lh3.googleusercontent.com/a/ACg8ocKAWHgJC8jMbUki7eJi94_4YTU_QE3Ztpkur0EzesNz7ao1nA4=s120-c-rp-mo-br100",
    starRating: 5,
    comment: "Amazing job by Lola would definitely recommend.",
    createTime: "2026-10-12T15:50:34.158828Z",
    updateTime: "2026-10-12T15:50:34.158928Z",
  },
  {
    reviewId: "AbFvOqmd76jg-Hg-_31xOYUIdfjHeMEeNjTmN1sntS_4NitVCL_NX82g2VP64FndaUKE5vuzHrLNIw",
    author: "Saliha Neji",
    profilePhotoUrl:
      "https://lh3.googleusercontent.com/a/ACg8ocLM2ctpT-zE1D4U4J_Qa3qO1p-RwfSw3u-Rri8xpKHzA5qIDw=s120-c-rp-mo-br100",
    starRating: 5,
    comment: "",
    createTime: "2026-10-12T11:35:09.588183Z",
    updateTime: "2026-10-12T11:35:09.588183Z",
  },
  {
    reviewId: "AbFvOqlNmQQhHyeaPDKyf-0q0gdMyksWiHuTcQSB23Hl2cPWwvNn-n-MYg4NCS57nmwOTXAQsrpJ-Q",
    author: "Victoria Changa",
    profilePhotoUrl:
      "https://lh3.googleusercontent.com/a-/ALV-UjXptOi-GuE08QdQQpEVnJKYmAyHuMLtQ87Emg18k8TNzqr67q8=s120-c-rp-mo-br100",
    starRating: 5,
    comment:
      "I booked a deep clean service for a neglected family bathroom. I am soo impressed with the service I received. I will definitely book again and book the same lady Munil. Despite the 2 hour timeframe I selected, I got exactly what I wanted - a deep cleaned bathroom.",
    createTime: "2026-10-03T18:35:06.702685Z",
    updateTime: "2026-10-03T18:35:06.702685Z",
  },
  {
    reviewId: "AbFvOqkLOfKMSaCSRVyOrtOOZZLsJ4VlHtMqUpo6vhmWHqyjKYtRnY_t1DLCMUzT7cLII4yENQaOOA",
    author: "Andrew Owusu",
    profilePhotoUrl:
      "https://lh3.googleusercontent.com/a-/ALV-UjW8tjPN7AyJHmiItFoJNwz9lR3BLrWmx0XEdMn7RHqgUDJfgAUS=s120-c-rp-mo-br100",
    starRating: 5,
    comment:
      "I've recently subscribed to bi-weekly cleaning services via Properties Maid Clean Ltd. I am actually impressed by the quality of the services/cleaning provided and the customer service provided. I therefore happy and willing to recommend their service to friends and family.",
    createTime: "2026-09-22T09:03:25.538872Z",
    updateTime: "2026-09-22T09:03:25.538872Z",
  },
  {
    reviewId: "AbFvOqnG9jKHCJPE5WFua_eXtvI3fx6hAMumcxd5K5oRIja7nHKDSUdaphKS05jh2Rrlks_2StIhrg",
    author: "Diamond D",
    profilePhotoUrl:
      "https://lh3.googleusercontent.com/a/ACg8ocL_PncjoPNDhOc1me8fnn2nE9Aog0cb3Z7LefOlDOpHDdrkHQ=s120-c-rp-mo-br100",
    starRating: 5,
    comment:
      "Been using Properties Maid Clean for a few months now and wanted to wait before leaving a review. I must say I've been very happy with the service. Always professional, timely and the quality of cleaning is top notch. Would definitely recommend!",
    createTime: "2026-09-20T11:06:37.815472Z",
    updateTime: "2026-09-20T11:06:37.815472Z",
  },
  {
    reviewId: "AbFvOqntP4kldzB4inPjcVwvZf1n6oUNJ7cljSTKA4WnnD-AO_LdV2--7xZGOxTTTun9AY41eORt",
    author: "SmaxTangoTV",
    profilePhotoUrl:
      "https://lh3.googleusercontent.com/a-/ALV-UjW4iiXiBFHXh81q1Uk5d8_Evv3f9Kwk6ep9pwKpi8N19ZTAFMM=s120-c-rp-mo-br100",
    starRating: 5,
    comment:
      "I approached the company on behalf of SmaxTangoTV with a slightly unusual request – I needed somebody to help with cleaning as part of filming a new home transformation series. From the very first conversation, the response from management was fantastic. The member of staff who attended also wore the company's branded uniform, which was a nice professional touch. A huge thank you to both the management and staff for being so responsive, flexible and supportive throughout. I would absolutely highly recommend this company.",
    createTime: "2026-08-19T10:14:05.133948Z",
    updateTime: "2026-08-19T10:14:05.133948Z",
  },
  {
    reviewId: "AbFvOqkHcydvVHDYjHF5ddsz0xjUAVI0bsC4b-TSm_1IGxNoScS3C3htOlP7bTulDMqTojfh0UFsYw",
    author: "James Bacon",
    profilePhotoUrl:
      "https://lh3.googleusercontent.com/a/ACg8ocJ521L2_S-JzAv9JJz43dYYpdFvQnIPDlFLeKGN96pf3CL25A=s120-c-rp-mo-ba12-br100",
    starRating: 5,
    comment:
      "I had a cleaner for just over a year; good service, mostly reliable. Was £25 p.h. 3 hours every 2 weeks.",
    createTime: "2026-08-07T12:23:18.516160Z",
    updateTime: "2026-08-07T13:05:20.275494Z",
  },
];

export const REVIEW_HIGHLIGHTS: ReviewHighlight[] = [
  {
    id: "rh-1",
    quote: "Amazing job by Lola would definitely recommend.",
    name: "Jenae Downes",
    rating: 5,
  },
  {
    id: "rh-2",
    quote: "I am soo impressed with the service I received. I will definitely book again.",
    name: "Victoria Changa",
    rating: 5,
  },
  {
    id: "rh-3",
    quote:
      "I am actually impressed by the quality of the services/cleaning provided and the customer service provided.",
    name: "Andrew Owusu",
    rating: 5,
  },
  {
    id: "rh-4",
    quote:
      "My experience with the company has been good, they found someone immediately.",
    name: "Lindsay Clark",
    rating: 4,
  },
];
