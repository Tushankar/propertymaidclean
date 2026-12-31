"use client";

/** One place the browser talks to: the real server, or the preview stand-in. */
import {
  changePasswordAction,
  deleteRecordAction,
  loadAdminAction,
  loadTrafficAction,
  resetContentAction,
  saveContentAction,
  saveRecordAction,
  signInAction,
  signOutAction,
} from "@/app/actions/admin";
import { submitApplication, submitBooking, submitEnquiry } from "@/app/actions/public";
import * as demo from "./demo/backend";
import { DEMO } from "./demo/flag";

const server = {
  loadAdmin: loadAdminAction,
  signIn: signInAction,
  signOut: signOutAction,
  changePassword: changePasswordAction,
  saveContent: saveContentAction,
  resetContent: resetContentAction,
  saveRecord: saveRecordAction,
  deleteRecord: deleteRecordAction,
  traffic: loadTrafficAction,
  submitBooking,
  submitEnquiry,
  submitApplication,
};

export const backend: typeof server = DEMO ? demo : server;
