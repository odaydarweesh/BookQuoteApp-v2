-- Create Collections table
CREATE TABLE Collections (
    Id SERIAL PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Description VARCHAR(500),
    UserId INTEGER NOT NULL,
    CreatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (UserId) REFERENCES Users(Id) ON DELETE CASCADE
);

-- Create CollectionBooks junction table
CREATE TABLE CollectionBooks (
    CollectionId INTEGER NOT NULL,
    BookId INTEGER NOT NULL,
    AddedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (CollectionId, BookId),
    FOREIGN KEY (CollectionId) REFERENCES Collections(Id) ON DELETE CASCADE,
    FOREIGN KEY (BookId) REFERENCES Books(Id) ON DELETE CASCADE
);

-- Create CollectionQuotes junction table
CREATE TABLE CollectionQuotes (
    CollectionId INTEGER NOT NULL,
    QuoteId INTEGER NOT NULL,
    AddedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (CollectionId, QuoteId),
    FOREIGN KEY (CollectionId) REFERENCES Collections(Id) ON DELETE CASCADE,
    FOREIGN KEY (QuoteId) REFERENCES Quotes(Id) ON DELETE CASCADE
);
