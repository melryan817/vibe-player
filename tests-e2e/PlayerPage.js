// tests-e2e/PlayerPage.js
const { expect } = require('@playwright/test');
const path = require('path');
const fs = require('fs');

exports.PlayerPage = class PlayerPage {
  constructor(page) {
    this.page = page;

    // --- Define UI Element Locators Here ---
    this.playPauseButton = page.locator('#playPause');
    this.fileNameDisplay = page.locator('#fileNameDisplay');
    this.dtmfDisplay = page.locator('#dtmfDisplay');
    this.cptDisplay = page.locator('#cpt-display-content');
    this.chooseFileButton = page.locator('#chooseFileButton');
    this.hiddenFileInput = page.locator('#hiddenAudioFile');
    // ADDED: Locator for the file info status text
    this.fileInfoStatus = page.locator('#fileInfo');
    this.timeDisplay = page.locator('#timeDisplay');
    this.seekBar = page.locator('#seekBar');
    this.jumpBack = page.locator('#jumpBack');
    this.jumpForward = page.locator('#jumpForward');
    this.jumpTimeInput = page.locator('#jumpTime');
  }

  // --- Define User Actions Here ---
  async goto() {
    // Assumes server is running on localhost:8080
    await this.page.goto('http://localhost:8080/');
    // REFACTORED: Wait for a more reliable signal of app initialization.
    // The uiManager sets this text to "No file selected." once it's fully ready.
    // This is much more robust than waiting for a static element to be visible.
    await expect(this.fileInfoStatus).toHaveText("No file selected.", { timeout: 10000 });
  }

  /**
   * [REVISED] Loads an audio file using a buffer.
   * This is more robust in CI environments than passing a file path.
   * @param {string} fileName - The name of the file in the test-audio directory.
   */
  async loadAudioFile(fileName) {
    console.log(`[Test Runner Log] Reading file into buffer: ${fileName}`);
    // Resolve the absolute path to the file
    const filePath = path.join(__dirname, `../test-audio/${fileName}`);
    const absoluteFilePath = path.resolve(filePath);
    const buffer = fs.readFileSync(absoluteFilePath);

    console.log(`[Test Runner Log] Setting file input from buffer. Name: ${fileName}, Size: ${buffer.length}`);
    await this.hiddenFileInput.setInputFiles({
      name: fileName,
      mimeType: fileName.endsWith('.wav') ? 'audio/wav' : 'audio/mpeg', // Adjust mimeType based on file extension
      buffer: buffer
    });
    console.log(`[Test Runner Log] File input set for: ${fileName}`);
  }

  // --- Define Test Assertions Here ---
  async expectControlsToBeEnabled() {
    await expect(this.playPauseButton).toBeEnabled({ timeout: 20000 });
  }

  async expectFileName(fileName) {
    await expect(this.fileNameDisplay).toHaveText(fileName);
  }

  async seekToMiddle() {
    await this.seekBar.click(); // Playwright clicks in the center by default
  }
};
